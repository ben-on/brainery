package handlers

import (
	mw "brainery/internal/middleware"
	"brainery/internal/models"
	"brainery/internal/repositories"
	"brainery/internal/services"
	"context"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"encoding/json"
	"errors"
	"github.com/jackc/pgx/v5"

	"github.com/go-chi/chi/v5"

	"golang.org/x/crypto/bcrypt"
	"io"
	"log"
	"net/http"
	"strconv"
	"time"
)

type API struct {
	Store   *repositories.Store
	Service *services.Service
	Secure  bool
	Origin  string
}

func write(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(v)
}
func fail(w http.ResponseWriter, status int, msg string) {
	write(w, status, map[string]any{"error": map[string]string{"message": msg}})
}
func decode(w http.ResponseWriter, r *http.Request, v any) bool {
	r.Body = http.MaxBytesReader(w, r.Body, 32768)
	d := json.NewDecoder(r.Body)
	d.DisallowUnknownFields()
	if e := d.Decode(v); e != nil {
		fail(w, 400, "Invalid request body")
		return false
	}
	if d.Decode(&struct{}{}) != io.EOF {
		fail(w, 400, "Only one JSON object is allowed")
		return false
	}
	return true
}
func (a *API) result(w http.ResponseWriter, v any, e error) {
	if errors.Is(e, pgx.ErrNoRows) {
		fail(w, 404, "Record not found")
		return
	}
	if e != nil {
		log.Print(e)
		fail(w, 500, "Unable to complete the request")
		return
	}
	write(w, 200, v)
}
func token() string {
	b := make([]byte, 32)
	if _, e := rand.Read(b); e != nil {
		panic(e)
	}
	return hex.EncodeToString(b)
}
func hash(s string) string { h := sha256.Sum256([]byte(s)); return hex.EncodeToString(h[:]) }

type authKey struct{}

func (a *API) auth(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		c, e := r.Cookie("brainery_session")
		if e != nil {
			fail(w, 401, "Please sign in")
			return
		}
		var csrf, email string
		e = a.Store.DB.QueryRow(r.Context(), `SELECT s.csrf,a.email FROM admin_sessions s JOIN admins a ON a.id=s.admin_id WHERE token_hash=$1 AND expires_at>now()`, hash(c.Value)).Scan(&csrf, &email)
		if e != nil {
			fail(w, 401, "Please sign in")
			return
		}
		if r.Method != "GET" && subtle.ConstantTimeCompare([]byte(r.Header.Get("X-CSRF-Token")), []byte(csrf)) != 1 {
			fail(w, 403, "Invalid security token")
			return
		}
		next.ServeHTTP(w, r.WithContext(context.WithValue(r.Context(), authKey{}, map[string]string{"email": email, "csrf_token": csrf})))
	})
}
func (a *API) Router() http.Handler {
	r := chi.NewRouter()
	l := mw.NewLimiter()
	r.Get("/api/v1/health", func(w http.ResponseWriter, r *http.Request) {
		if e := a.Store.DB.Ping(r.Context()); e != nil {
			fail(w, 503, "Database unavailable")
			return
		}
		write(w, 200, map[string]string{"status": "ok"})
	})
	r.Get("/api/v1/curriculum", func(w http.ResponseWriter, r *http.Request) { v, e := a.Store.Modules(r.Context()); a.result(w, v, e) })
	r.Get("/api/v1/program", func(w http.ResponseWriter, r *http.Request) {
		var title, description string
		e := a.Store.DB.QueryRow(r.Context(), `SELECT title,description FROM programs WHERE id=1`).Scan(&title, &description)
		a.result(w, map[string]string{"title": title, "description": description}, e)
	})
	r.Get("/api/v1/settings", func(w http.ResponseWriter, r *http.Request) { v, e := a.Store.Settings(r.Context()); a.result(w, v, e) })
	r.Get("/api/v1/challenges", a.challenges)
	r.Get("/api/v1/challenges/{id}", a.challenges)
	r.With(func(h http.Handler) http.Handler { return l.Limit(60, h) }).Post("/api/v1/challenges/{id}/check", a.check)
	r.With(func(h http.Handler) http.Handler { return l.Limit(5, h) }).Post("/api/v1/applications", a.apply)
	r.With(func(h http.Handler) http.Handler { return l.Limit(5, h) }).Post("/api/v1/contact", a.contact)
	r.With(func(h http.Handler) http.Handler { return l.Limit(5, h) }).Post("/api/v1/admin/login", a.login)
	r.Route("/api/v1/admin", func(r chi.Router) {
		r.Use(a.auth)
		r.Get("/me", func(w http.ResponseWriter, r *http.Request) { write(w, 200, r.Context().Value(authKey{})) })
		r.Post("/logout", a.logout)
		r.Get("/dashboard", a.dashboard)
		r.Get("/applications", a.applications)
		r.Get("/applications/{id}", a.applications)
		r.Patch("/applications/{id}", a.status)
		r.Get("/contacts", a.contacts)
		r.Patch("/contacts/{id}", a.resolve)
		r.Get("/challenges", a.adminChallenges)
		r.Post("/challenges", a.saveChallenge)
		r.Put("/challenges/{id}", a.saveChallenge)
		r.Delete("/challenges/{id}", a.deleteChallenge)
		r.Get("/settings", func(w http.ResponseWriter, r *http.Request) { v, e := a.Store.Settings(r.Context()); a.result(w, v, e) })
		r.Put("/settings", a.settings)
	})
	r.NotFound(func(w http.ResponseWriter, r *http.Request) { fail(w, 404, "Not found") })
	return mw.Security(a.Origin, r)
}
func (a *API) challenges(w http.ResponseWriter, r *http.Request) {
	v, e := a.Store.Challenges(r.Context(), false)
	if e != nil {
		a.result(w, nil, e)
		return
	}
	id := chi.URLParam(r, "id")
	for i := range v {
		v[i].Answer = ""
		v[i].Explanation = ""
		if id == strconv.FormatInt(v[i].ID, 10) {
			write(w, 200, v[i])
			return
		}
	}
	if id != "" {
		fail(w, 404, "Challenge not found")
		return
	}
	write(w, 200, v)
}
func (a *API) check(w http.ResponseWriter, r *http.Request) {
	var b struct {
		Answer string `json:"answer"`
	}
	if !decode(w, r, &b) {
		return
	}
	if len(b.Answer) > 500 {
		fail(w, 400, "Answer is too long")
		return
	}
	cs, e := a.Store.Challenges(r.Context(), false)
	if e != nil {
		a.result(w, nil, e)
		return
	}
	for _, c := range cs {
		if strconv.FormatInt(c.ID, 10) == chi.URLParam(r, "id") {
			write(w, 200, map[string]any{"correct": models.Check(c, b.Answer), "explanation": c.Explanation})
			return
		}
	}
	fail(w, 404, "Challenge not found")
}
func (a *API) apply(w http.ResponseWriter, r *http.Request) {
	var b models.Application
	if !decode(w, r, &b) {
		return
	}
	if e := b.Validate(); e != nil {
		fail(w, 422, e.Error())
		return
	}
	id, e := a.Service.Apply(r.Context(), b)
	if e != nil {
		a.result(w, nil, e)
		return
	}
	write(w, 201, map[string]any{"id": id, "message": "Your application is saved. Brainery will contact your parent or guardian."})
}
func (a *API) contact(w http.ResponseWriter, r *http.Request) {
	var b models.Contact
	if !decode(w, r, &b) {
		return
	}
	if e := b.Validate(); e != nil {
		fail(w, 422, e.Error())
		return
	}
	id, e := a.Service.Contact(r.Context(), b)
	if e != nil {
		a.result(w, nil, e)
		return
	}
	write(w, 201, map[string]any{"id": id, "message": "Thank you. Your inquiry has been saved."})
}
func (a *API) login(w http.ResponseWriter, r *http.Request) {
	var b struct {
		Email    string `json:"email"`
		Password string `json:"password"`
	}
	if !decode(w, r, &b) {
		return
	}
	var id int64
	var pw string
	e := a.Store.DB.QueryRow(r.Context(), `SELECT id,password_hash FROM admins WHERE email=$1`, b.Email).Scan(&id, &pw)
	if e != nil || bcrypt.CompareHashAndPassword([]byte(pw), []byte(b.Password)) != nil {
		fail(w, 401, "Email or password is incorrect")
		return
	}
	t, csrf := token(), token()
	_, e = a.Store.DB.Exec(r.Context(), `INSERT INTO admin_sessions(token_hash,admin_id,csrf,expires_at) VALUES($1,$2,$3,$4)`, hash(t), id, csrf, time.Now().Add(8*time.Hour))
	if e != nil {
		a.result(w, nil, e)
		return
	}
	a.Store.DB.Exec(r.Context(), `DELETE FROM admin_sessions WHERE expires_at<now()`)
	http.SetCookie(w, &http.Cookie{Name: "brainery_session", Value: t, Path: "/api/v1/admin", HttpOnly: true, Secure: a.Secure, SameSite: http.SameSiteStrictMode, MaxAge: 28800})
	write(w, 200, map[string]string{"csrf_token": csrf, "email": b.Email})
}
func (a *API) logout(w http.ResponseWriter, r *http.Request) {
	c, _ := r.Cookie("brainery_session")
	_, e := a.Store.DB.Exec(r.Context(), `DELETE FROM admin_sessions WHERE token_hash=$1`, hash(c.Value))
	if e != nil {
		a.result(w, nil, e)
		return
	}
	http.SetCookie(w, &http.Cookie{Name: "brainery_session", Value: "", Path: "/api/v1/admin", HttpOnly: true, Secure: a.Secure, SameSite: http.SameSiteStrictMode, MaxAge: -1})
	write(w, 200, map[string]bool{"ok": true})
}
func pagination(r *http.Request) (int, int) {
	p, _ := strconv.Atoi(r.URL.Query().Get("page"))
	if p < 1 {
		p = 1
	}
	return 20, (p - 1) * 20
}
func (a *API) applications(w http.ResponseWriter, r *http.Request) {
	where, args := repositories.Filter(r.URL.Query().Get("grade"), r.URL.Query().Get("status"))
	id := chi.URLParam(r, "id")
	if id != "" {
		where = "id::text=$1"
		args = []any{id}
	}
	limit, offset := pagination(r)
	v, total, e := a.Store.ListJSON(r.Context(), "applications", where, args, limit, offset)
	if e != nil {
		a.result(w, nil, e)
		return
	}
	if id != "" {
		if total == 0 {
			fail(w, 404, "Application not found")
			return
		}
		write(w, 200, v[0])
		return
	}
	write(w, 200, map[string]any{"items": v, "total": total})
}
func (a *API) contacts(w http.ResponseWriter, r *http.Request) {
	limit, offset := pagination(r)
	v, total, e := a.Store.ListJSON(r.Context(), "contact_messages", "true", nil, limit, offset)
	if e != nil {
		a.result(w, nil, e)
		return
	}
	write(w, 200, map[string]any{"items": v, "total": total})
}
func (a *API) status(w http.ResponseWriter, r *http.Request) {
	var b struct {
		Status string `json:"status"`
	}
	if !decode(w, r, &b) {
		return
	}
	if !models.ValidStatus(b.Status) {
		fail(w, 422, "Invalid application status")
		return
	}
	tag, e := a.Store.DB.Exec(r.Context(), `UPDATE applications SET status=$1 WHERE id::text=$2`, b.Status, chi.URLParam(r, "id"))
	if e != nil {
		a.result(w, nil, e)
		return
	}
	if tag.RowsAffected() == 0 {
		fail(w, 404, "Application not found")
		return
	}
	write(w, 200, map[string]bool{"ok": true})
}
func (a *API) resolve(w http.ResponseWriter, r *http.Request) {
	var b struct {
		Resolved bool `json:"resolved"`
	}
	if !decode(w, r, &b) {
		return
	}
	tag, e := a.Store.DB.Exec(r.Context(), `UPDATE contact_messages SET resolved=$1 WHERE id::text=$2`, b.Resolved, chi.URLParam(r, "id"))
	if e != nil {
		a.result(w, nil, e)
		return
	}
	if tag.RowsAffected() == 0 {
		fail(w, 404, "Inquiry not found")
		return
	}
	write(w, 200, map[string]bool{"ok": true})
}
func (a *API) dashboard(w http.ResponseWriter, r *http.Request) {
	v := map[string]int{}
	for k, q := range map[string]string{"applications": "SELECT count(*) FROM applications", "new": "SELECT count(*) FROM applications WHERE status='New'", "inquiries": "SELECT count(*) FROM contact_messages WHERE NOT resolved", "challenges": "SELECT count(*) FROM challenges WHERE published"} {
		var n int
		if e := a.Store.DB.QueryRow(r.Context(), q).Scan(&n); e != nil {
			a.result(w, nil, e)
			return
		}
		v[k] = n
	}
	write(w, 200, v)
}
func (a *API) adminChallenges(w http.ResponseWriter, r *http.Request) {
	v, e := a.Store.Challenges(r.Context(), true)
	a.result(w, v, e)
}
func (a *API) saveChallenge(w http.ResponseWriter, r *http.Request) {
	var c models.Challenge
	if !decode(w, r, &c) {
		return
	}
	c.ID = 0
	if id := chi.URLParam(r, "id"); id != "" {
		n, e := strconv.ParseInt(id, 10, 64)
		if e != nil || n < 1 {
			fail(w, 400, "Invalid challenge ID")
			return
		}
		c.ID = n
	}
	if e := c.Validate(); e != nil {
		fail(w, 422, e.Error())
		return
	}
	id, e := a.Store.SaveChallenge(r.Context(), c)
	a.result(w, map[string]int64{"id": id}, e)
}
func (a *API) deleteChallenge(w http.ResponseWriter, r *http.Request) {
	tag, e := a.Store.DB.Exec(r.Context(), `DELETE FROM challenges WHERE id::text=$1`, chi.URLParam(r, "id"))
	if e != nil {
		a.result(w, nil, e)
		return
	}
	if tag.RowsAffected() == 0 {
		fail(w, 404, "Challenge not found")
		return
	}
	write(w, 200, map[string]bool{"ok": true})
}
func (a *API) settings(w http.ResponseWriter, r *http.Request) {
	var m map[string]string
	if !decode(w, r, &m) {
		return
	}
	for k, v := range m {
		if (k != "contact_email" && k != "contact_phone" && k != "contact_location") || len(v) > 200 {
			fail(w, 422, "Invalid setting")
			return
		}
		if k == "contact_email" && v != "" && !models.ValidEmail(v) {
			fail(w, 422, "Invalid contact email")
			return
		}
	}
	tx, e := a.Store.DB.Begin(r.Context())
	if e != nil {
		a.result(w, nil, e)
		return
	}
	defer tx.Rollback(r.Context())
	for k, v := range m {
		if _, e = tx.Exec(r.Context(), `INSERT INTO site_settings(key,value) VALUES($1,$2) ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value`, k, v); e != nil {
			a.result(w, nil, e)
			return
		}
	}
	e = tx.Commit(r.Context())
	a.result(w, m, e)
}
