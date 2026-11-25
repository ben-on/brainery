package main

import (
	"brainery/internal/config"
	"brainery/internal/handlers"
	"brainery/internal/models"
	"brainery/internal/repositories"
	"brainery/internal/services"
	"context"
	"embed"
	"encoding/json"
	"github.com/jackc/pgx/v5/pgxpool"
	"golang.org/x/crypto/bcrypt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"
)

//go:embed seed.json
var content embed.FS

func main() {
	c, e := config.Load()
	if e != nil {
		log.Fatal(e)
	}
	ctx := context.Background()
	db, e := pgxpool.New(ctx, c.Database)
	if e != nil {
		log.Fatal(e)
	}
	defer db.Close()
	if e = db.Ping(ctx); e != nil {
		log.Fatal(e)
	}
	schema, e := os.ReadFile("migrations/001_init.sql")
	if e != nil {
		log.Fatal(e)
	}
	if _, e = db.Exec(ctx, string(schema)); e != nil {
		log.Fatal(e)
	}
	store := &repositories.Store{DB: db}
	if e = seed(ctx, store); e != nil {
		log.Fatal(e)
	}
	if c.AdminEmail != "" {
		pw, e := bcrypt.GenerateFromPassword([]byte(c.AdminPassword), 12)
		if e != nil {
			log.Fatal(e)
		}
		if _, e = db.Exec(ctx, `INSERT INTO admins(email,password_hash) VALUES($1,$2) ON CONFLICT(email) DO NOTHING`, c.AdminEmail, string(pw)); e != nil {
			log.Fatal(e)
		}
	}
	for key, value := range map[string]string{"contact_email": os.Getenv("CONTACT_EMAIL"), "contact_phone": os.Getenv("CONTACT_PHONE"), "contact_location": os.Getenv("CONTACT_LOCATION")} {
		if _, e = db.Exec(ctx, `INSERT INTO site_settings(key,value) VALUES($1,$2) ON CONFLICT(key) DO NOTHING`, key, value); e != nil {
			log.Fatal(e)
		}
	}
	if len(os.Args) > 1 && os.Args[1] == "setup" {
		log.Print("Migrations, seed and administrator setup complete")
		return
	}
	api := &handlers.API{Store: store, Service: &services.Service{Store: store}, Secure: c.Secure, Origin: c.Origin}
	server := &http.Server{Addr: c.Address, Handler: api.Router(), ReadHeaderTimeout: 5 * time.Second, ReadTimeout: 15 * time.Second, WriteTimeout: 20 * time.Second, IdleTimeout: 60 * time.Second}
	stop := make(chan os.Signal, 1)
	signal.Notify(stop, os.Interrupt, syscall.SIGTERM)
	go func() {
		<-stop
		ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		server.Shutdown(ctx)
	}()
	log.Printf("Brainery API listening on %s", c.Address)
	if e = server.ListenAndServe(); e != http.ErrServerClosed {
		log.Fatal(e)
	}
}
func seed(ctx context.Context, s *repositories.Store) error {
	var data struct {
		Modules    []models.Module    `json:"modules"`
		Challenges []models.Challenge `json:"challenges"`
	}
	b, e := content.ReadFile("seed.json")
	if e != nil {
		return e
	}
	if e = json.Unmarshal(b, &data); e != nil {
		return e
	}
	tx, e := s.DB.Begin(ctx)
	if e != nil {
		return e
	}
	defer tx.Rollback(ctx)
	if _, e = tx.Exec(ctx, `SELECT pg_advisory_xact_lock(7182026)`); e != nil {
		return e
	}
	if _, e = tx.Exec(ctx, `INSERT INTO programs VALUES(1,'The six-month thinking journey','A beginner-friendly program for grades 7–12, combining logic, mathematical reasoning, Python and independent problem solving.') ON CONFLICT DO NOTHING`); e != nil {
		return e
	}
	for _, m := range data.Modules {
		tag, e := tx.Exec(ctx, `INSERT INTO curriculum_modules VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING`, m.ID, m.Title, m.Objective, m.Skills, m.Exercise, m.Outcome)
		if e != nil {
			return e
		}
		if tag.RowsAffected() > 0 {
			for i, t := range m.Topics {
				if _, e = tx.Exec(ctx, `INSERT INTO curriculum_topics(module_id,title,position) VALUES($1,$2,$3)`, m.ID, t, i); e != nil {
					return e
				}
			}
		}
	}
	var count int
	if e = tx.QueryRow(ctx, `SELECT count(*) FROM site_settings WHERE key='seed_complete'`).Scan(&count); e != nil {
		return e
	}
	if count == 0 {
		for _, c := range data.Challenges {
			var id int64
			if e = tx.QueryRow(ctx, `INSERT INTO challenges(title,category,difficulty,statement,hint,answer,explanation,published) VALUES($1,$2,$3,$4,$5,$6,$7,true) RETURNING id`, c.Title, c.Category, c.Difficulty, c.Statement, c.Hint, c.Answer, c.Explanation).Scan(&id); e != nil {
				return e
			}
			for i, o := range c.Options {
				if _, e = tx.Exec(ctx, `INSERT INTO challenge_options(challenge_id,label,position) VALUES($1,$2,$3)`, id, o, i); e != nil {
					return e
				}
			}
		}
		if _, e = tx.Exec(ctx, `INSERT INTO site_settings VALUES('seed_complete','true')`); e != nil {
			return e
		}
	}
	return tx.Commit(ctx)
}
