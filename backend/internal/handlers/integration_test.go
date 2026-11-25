package handlers

import (
	"brainery/internal/repositories"
	"brainery/internal/services"
	"context"
	"encoding/json"
	"fmt"
	"github.com/jackc/pgx/v5/pgxpool"
	"golang.org/x/crypto/bcrypt"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"
)

// Uses a dedicated disposable database; never point TEST_DATABASE_URL at a real deployment.
func TestPostgresWorkflow(t *testing.T) {
	url := os.Getenv("TEST_DATABASE_URL")
	if url == "" {
		t.Skip("set TEST_DATABASE_URL to run PostgreSQL integration tests")
	}
	ctx := context.Background()
	db, e := pgxpool.New(ctx, url)
	if e != nil {
		t.Fatal(e)
	}
	defer db.Close()
	schema, e := os.ReadFile("../../migrations/001_init.sql")
	if e != nil {
		t.Fatal(e)
	}
	if _, e = db.Exec(ctx, string(schema)); e != nil {
		t.Fatal(e)
	}
	s := &repositories.Store{DB: db}
	h := (&API{Store: s, Service: &services.Service{Store: s}, Origin: "http://localhost:5173"}).Router()
	pw, _ := bcrypt.GenerateFromPassword([]byte("Integration-test-password"), bcrypt.MinCost)
	var adminID int64
	e = db.QueryRow(ctx, `INSERT INTO admins(email,password_hash) VALUES('integration@example.test',$1) ON CONFLICT(email) DO UPDATE SET password_hash=EXCLUDED.password_hash RETURNING id`, string(pw)).Scan(&adminID)
	if e != nil {
		t.Fatal(e)
	}
	defer db.Exec(ctx, `DELETE FROM admins WHERE id=$1`, adminID)
	request := func(method, path, body string, cookie *http.Cookie, csrf string) *httptest.ResponseRecorder {
		r := httptest.NewRequest(method, "/api/v1"+path, strings.NewReader(body))
		r.Header.Set("Origin", "http://localhost:5173")
		r.Header.Set("Content-Type", "application/json")
		if cookie != nil {
			r.AddCookie(cookie)
		}
		if csrf != "" {
			r.Header.Set("X-CSRF-Token", csrf)
		}
		w := httptest.NewRecorder()
		h.ServeHTTP(w, r)
		return w
	}
	assert := func(w *httptest.ResponseRecorder, status int) {
		t.Helper()
		if w.Code != status {
			t.Fatalf("status %d want %d: %s", w.Code, status, w.Body.String())
		}
	}
	assert(request("GET", "/admin/applications", "", nil, ""), 401)
	assert(request("POST", "/applications", `{"parent_name":"X"}`, nil, ""), 422)
	key := token()
	body := fmt.Sprintf(`{"parent_name":"Integration Parent","email":"parent@example.test","phone":"+251911000000","grade":8,"track":"Junior","consent":true,"submission_key":%q}`, key)
	w := request("POST", "/applications", body, nil, "")
	assert(w, 201)
	var created struct {
		ID int64 `json:"id"`
	}
	json.Unmarshal(w.Body.Bytes(), &created)
	defer db.Exec(ctx, `DELETE FROM applications WHERE id=$1`, created.ID)
	w = request("POST", "/applications", body, nil, "")
	assert(w, 201)
	var duplicate struct {
		ID int64 `json:"id"`
	}
	json.Unmarshal(w.Body.Bytes(), &duplicate)
	if duplicate.ID != created.ID {
		t.Fatal("duplicate application created")
	}
	assert(request("POST", "/contact", `{"name":"Parent","email":"parent@example.test","subject":"Test inquiry","message":"Tell me about the program please.","submission_key":"`+key+`"}`, nil, ""), 201)
	defer db.Exec(ctx, `DELETE FROM contact_messages WHERE submission_key=$1`, key)
	assert(request("POST", "/admin/login", `{"email":"integration@example.test","password":"wrong"}`, nil, ""), 401)
	w = request("POST", "/admin/login", `{"email":"integration@example.test","password":"Integration-test-password"}`, nil, "")
	assert(w, 200)
	var auth struct {
		CSRF string `json:"csrf_token"`
	}
	json.Unmarshal(w.Body.Bytes(), &auth)
	cookies := w.Result().Cookies()
	if len(cookies) == 0 || !cookies[0].HttpOnly || cookies[0].SameSite != http.SameSiteStrictMode {
		t.Fatal("insecure session cookie")
	}
	cookie := cookies[0]
	assert(request("GET", "/admin/me", "", cookie, ""), 200)
	assert(request("GET", fmt.Sprintf("/admin/applications/%d", created.ID), "", cookie, ""), 200)
	assert(request("PATCH", fmt.Sprintf("/admin/applications/%d", created.ID), `{"status":"Accepted"}`, cookie, ""), 403)
	assert(request("PATCH", fmt.Sprintf("/admin/applications/%d", created.ID), `{"status":"Accepted"}`, cookie, auth.CSRF), 200)
	var status string
	db.QueryRow(ctx, `SELECT status FROM applications WHERE id=$1`, created.ID).Scan(&status)
	if status != "Accepted" {
		t.Fatal("status did not persist")
	}
	challenge := `{"title":"Integration puzzle","category":"Logic","difficulty":"Warm-up","statement":"Two plus two?","hint":"Count","answer":"4","explanation":"Two pairs make four.","options":["3","4"],"published":true}`
	w = request("POST", "/admin/challenges", challenge, cookie, auth.CSRF)
	assert(w, 200)
	var cid struct {
		ID int64 `json:"id"`
	}
	json.Unmarshal(w.Body.Bytes(), &cid)
	defer db.Exec(ctx, `DELETE FROM challenges WHERE id=$1`, cid.ID)
	w = request("GET", fmt.Sprintf("/challenges/%d", cid.ID), "", nil, "")
	assert(w, 200)
	if strings.Contains(w.Body.String(), `"answer"`) || strings.Contains(w.Body.String(), `"explanation"`) {
		t.Fatal("public answer leaked")
	}
	w = request("POST", fmt.Sprintf("/challenges/%d/check", cid.ID), `{"answer":"4"}`, nil, "")
	assert(w, 200)
	if !strings.Contains(w.Body.String(), `"correct":true`) {
		t.Fatal("correct answer rejected")
	}
	assert(request("POST", "/admin/logout", `{}`, cookie, auth.CSRF), 200)
	assert(request("GET", "/admin/me", "", cookie, ""), 401)
}
