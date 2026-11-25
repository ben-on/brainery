package repositories

import (
	"brainery/internal/models"
	"context"
	"encoding/json"
	"fmt"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"strings"
)

type Store struct{ DB *pgxpool.Pool }

func (s *Store) Application(ctx context.Context, a models.Application) (int64, error) {
	var id int64
	e := s.DB.QueryRow(ctx, `INSERT INTO applications(parent_name,email,phone,grade,track,experience,comments,consent,submission_key) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT(submission_key) DO UPDATE SET submission_key=EXCLUDED.submission_key RETURNING id`, a.ParentName, a.Email, a.Phone, a.Grade, a.Track, a.Experience, a.Comments, a.Consent, a.Key).Scan(&id)
	return id, e
}
func (s *Store) Contact(ctx context.Context, c models.Contact) (int64, error) {
	var id int64
	e := s.DB.QueryRow(ctx, `INSERT INTO contact_messages(name,email,subject,message,submission_key) VALUES($1,$2,$3,$4,$5) ON CONFLICT(submission_key) DO UPDATE SET submission_key=EXCLUDED.submission_key RETURNING id`, c.Name, c.Email, c.Subject, c.Message, c.Key).Scan(&id)
	return id, e
}
func (s *Store) Challenges(ctx context.Context, admin bool) ([]models.Challenge, error) {
	rows, e := s.DB.Query(ctx, `SELECT id,title,category,difficulty,statement,hint,answer,explanation,published FROM challenges WHERE ($1 OR published) ORDER BY id`, admin)
	if e != nil {
		return nil, e
	}
	defer rows.Close()
	out := []models.Challenge{}
	for rows.Next() {
		var c models.Challenge
		if e = rows.Scan(&c.ID, &c.Title, &c.Category, &c.Difficulty, &c.Statement, &c.Hint, &c.Answer, &c.Explanation, &c.Published); e != nil {
			return nil, e
		}
		out = append(out, c)
	}
	if e = rows.Err(); e != nil {
		return nil, e
	}
	rows.Close()
	for i := range out {
		opts, e := s.DB.Query(ctx, `SELECT label FROM challenge_options WHERE challenge_id=$1 ORDER BY position`, out[i].ID)
		if e != nil {
			return nil, e
		}
		out[i].Options = []string{}
		for opts.Next() {
			var v string
			if e = opts.Scan(&v); e != nil {
				opts.Close()
				return nil, e
			}
			out[i].Options = append(out[i].Options, v)
		}
		e = opts.Err()
		opts.Close()
		if e != nil {
			return nil, e
		}
	}
	return out, nil
}
func (s *Store) SaveChallenge(ctx context.Context, c models.Challenge) (int64, error) {
	tx, e := s.DB.Begin(ctx)
	if e != nil {
		return 0, e
	}
	defer tx.Rollback(ctx)
	if c.ID == 0 {
		e = tx.QueryRow(ctx, `INSERT INTO challenges(title,category,difficulty,statement,hint,answer,explanation,published) VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`, c.Title, c.Category, c.Difficulty, c.Statement, c.Hint, c.Answer, c.Explanation, c.Published).Scan(&c.ID)
	} else {
		tag, err := tx.Exec(ctx, `UPDATE challenges SET title=$2,category=$3,difficulty=$4,statement=$5,hint=$6,answer=$7,explanation=$8,published=$9 WHERE id=$1`, c.ID, c.Title, c.Category, c.Difficulty, c.Statement, c.Hint, c.Answer, c.Explanation, c.Published)
		e = err
		if e == nil && tag.RowsAffected() == 0 {
			return 0, pgx.ErrNoRows
		}
	}
	if e != nil {
		return 0, e
	}
	if _, e = tx.Exec(ctx, `DELETE FROM challenge_options WHERE challenge_id=$1`, c.ID); e != nil {
		return 0, e
	}
	for i, o := range c.Options {
		if _, e = tx.Exec(ctx, `INSERT INTO challenge_options(challenge_id,label,position) VALUES($1,$2,$3)`, c.ID, o, i); e != nil {
			return 0, e
		}
	}
	return c.ID, tx.Commit(ctx)
}
func (s *Store) Modules(ctx context.Context) ([]models.Module, error) {
	rows, e := s.DB.Query(ctx, `SELECT m.id,m.title,m.objective,m.skills,m.exercise,m.outcome,COALESCE(json_agg(t.title ORDER BY t.position) FILTER(WHERE t.id IS NOT NULL),'[]') FROM curriculum_modules m LEFT JOIN curriculum_topics t ON t.module_id=m.id GROUP BY m.id ORDER BY m.id`)
	if e != nil {
		return nil, e
	}
	defer rows.Close()
	out := []models.Module{}
	for rows.Next() {
		var m models.Module
		var b []byte
		if e = rows.Scan(&m.ID, &m.Title, &m.Objective, &m.Skills, &m.Exercise, &m.Outcome, &b); e != nil {
			return nil, e
		}
		if e = json.Unmarshal(b, &m.Topics); e != nil {
			return nil, e
		}
		out = append(out, m)
	}
	return out, rows.Err()
}
func (s *Store) Settings(ctx context.Context) (map[string]string, error) {
	rows, e := s.DB.Query(ctx, `SELECT key,value FROM site_settings WHERE key LIKE 'contact_%'`)
	if e != nil {
		return nil, e
	}
	defer rows.Close()
	m := map[string]string{}
	for rows.Next() {
		var k, v string
		if e = rows.Scan(&k, &v); e != nil {
			return nil, e
		}
		m[k] = v
	}
	return m, rows.Err()
}

// ListJSON only receives table names and predicates defined by handlers, never request SQL.
func (s *Store) ListJSON(ctx context.Context, table, where string, args []any, limit, offset int) ([]json.RawMessage, int, error) {
	var total int
	e := s.DB.QueryRow(ctx, "SELECT count(*) FROM "+table+" WHERE "+where, args...).Scan(&total)
	if e != nil {
		return nil, 0, e
	}
	args = append(args, limit, offset)
	q := fmt.Sprintf("SELECT row_to_json(t) FROM (SELECT * FROM %s WHERE %s ORDER BY id DESC LIMIT $%d OFFSET $%d) t", table, where, len(args)-1, len(args))
	rows, e := s.DB.Query(ctx, q, args...)
	if e != nil {
		return nil, 0, e
	}
	defer rows.Close()
	out := []json.RawMessage{}
	for rows.Next() {
		var b []byte
		if e = rows.Scan(&b); e != nil {
			return nil, 0, e
		}
		var item map[string]any
		json.Unmarshal(b, &item)
		delete(item, "submission_key")
		b, _ = json.Marshal(item)
		out = append(out, b)
	}
	return out, total, rows.Err()
}
func Filter(grade, status string) (string, []any) {
	w := []string{"true"}
	a := []any{}
	if grade != "" {
		a = append(a, grade)
		w = append(w, fmt.Sprintf("grade::text=$%d", len(a)))
	}
	if status != "" {
		a = append(a, status)
		w = append(w, fmt.Sprintf("status=$%d", len(a)))
	}
	return strings.Join(w, " AND "), a
}
