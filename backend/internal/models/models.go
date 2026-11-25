package models

import (
	"fmt"
	"net/mail"
	"strings"
)

type Application struct {
	ID         int64  `json:"id"`
	ParentName string `json:"parent_name"`
	Email      string `json:"email"`
	Phone      string `json:"phone"`
	Grade      int    `json:"grade"`
	Track      string `json:"track"`
	Experience string `json:"experience"`
	Comments   string `json:"comments"`
	Consent    bool   `json:"consent"`
	Status     string `json:"status"`
	Key        string `json:"submission_key"`
	Website    string `json:"website"`
	CreatedAt  string `json:"created_at"`
}

func ValidEmail(s string) bool {
	a, e := mail.ParseAddress(s)
	return e == nil && a.Address == s && len(s) <= 254
}
func (a Application) Validate() error {
	if len(strings.TrimSpace(a.ParentName)) < 2 || len(a.ParentName) > 120 || !ValidEmail(a.Email) || len(a.Phone) < 7 || len(a.Phone) > 30 || a.Grade < 7 || a.Grade > 12 || !a.Consent || len(a.Key) < 16 || len(a.Key) > 100 || a.Website != "" || len(a.Comments) > 3000 || len(a.Experience) > 1000 {
		return fmt.Errorf("Please check your name, email, phone, grade and consent")
	}
	if (a.Grade <= 9 && a.Track != "Junior") || (a.Grade >= 10 && a.Track != "Senior") {
		return fmt.Errorf("Choose the track that matches the student's grade")
	}
	return nil
}

type Contact struct {
	ID        int64  `json:"id"`
	Name      string `json:"name"`
	Email     string `json:"email"`
	Subject   string `json:"subject"`
	Message   string `json:"message"`
	Resolved  bool   `json:"resolved"`
	Key       string `json:"submission_key"`
	Website   string `json:"website"`
	CreatedAt string `json:"created_at"`
}

func (c Contact) Validate() error {
	if len(strings.TrimSpace(c.Name)) < 2 || len(c.Name) > 120 || !ValidEmail(c.Email) || len(strings.TrimSpace(c.Subject)) < 3 || len(c.Subject) > 200 || len(strings.TrimSpace(c.Message)) < 10 || len(c.Message) > 5000 || len(c.Key) < 16 || len(c.Key) > 100 || c.Website != "" {
		return fmt.Errorf("Please provide a name, valid email, subject and message (10–5000 characters)")
	}
	return nil
}

type Challenge struct {
	ID          int64    `json:"id"`
	Title       string   `json:"title"`
	Category    string   `json:"category"`
	Difficulty  string   `json:"difficulty"`
	Statement   string   `json:"statement"`
	Hint        string   `json:"hint"`
	Answer      string   `json:"answer,omitempty"`
	Explanation string   `json:"explanation,omitempty"`
	Published   bool     `json:"published"`
	Options     []string `json:"options"`
}

func (c Challenge) Validate() error {
	if strings.TrimSpace(c.Title) == "" || strings.TrimSpace(c.Statement) == "" || strings.TrimSpace(c.Answer) == "" || strings.TrimSpace(c.Explanation) == "" || c.Category == "" || c.Difficulty == "" || len(c.Title) > 200 || len(c.Statement) > 5000 || len(c.Options) > 12 {
		return fmt.Errorf("Title, category, difficulty, problem, answer and explanation are required")
	}
	if len(c.Options) > 0 {
		ok := false
		for _, o := range c.Options {
			if Normalize(o) == Normalize(c.Answer) {
				ok = true
			}
		}
		if !ok {
			return fmt.Errorf("The answer must match an option")
		}
	}
	return nil
}
func Normalize(s string) string {
	return strings.ToLower(strings.Join(strings.Fields(strings.TrimSpace(s)), " "))
}
func Check(c Challenge, s string) bool { return Normalize(c.Answer) == Normalize(s) }
func ValidStatus(s string) bool {
	for _, v := range []string{"New", "Under Review", "Contacted", "Accepted", "Waitlisted", "Rejected"} {
		if s == v {
			return true
		}
	}
	return false
}

type Module struct {
	ID        int      `json:"id"`
	Title     string   `json:"title"`
	Objective string   `json:"objective"`
	Skills    string   `json:"skills"`
	Exercise  string   `json:"exercise"`
	Outcome   string   `json:"outcome"`
	Topics    []string `json:"topics"`
}
