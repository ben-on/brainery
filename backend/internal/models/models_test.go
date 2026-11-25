package models

import "testing"

func TestApplicationValidation(t *testing.T) {
	a := Application{ParentName: "Parent Example", Email: "parent@example.com", Phone: "+251911000000", Grade: 8, Track: "Junior", Consent: true, Key: "unique-submission-123"}
	if e := a.Validate(); e != nil {
		t.Fatal(e)
	}
	cases := []struct {
		name   string
		mutate func(*Application)
	}{{"consent", func(a *Application) { a.Consent = false }}, {"email", func(a *Application) { a.Email = "not-email" }}, {"minor-grade", func(a *Application) { a.Grade = 6 }}, {"track", func(a *Application) { a.Track = "Senior" }}, {"spam", func(a *Application) { a.Website = "spam" }}, {"key", func(a *Application) { a.Key = "short" }}}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			b := a
			c.mutate(&b)
			if b.Validate() == nil {
				t.Fatal("invalid application accepted")
			}
		})
	}
}
func TestContactValidation(t *testing.T) {
	c := Contact{Name: "Parent", Email: "p@example.com", Subject: "Program question", Message: "Please tell me more about the program.", Key: "contact-unique-1234"}
	if e := c.Validate(); e != nil {
		t.Fatal(e)
	}
	c.Message = "short"
	if c.Validate() == nil {
		t.Fatal("short message accepted")
	}
}
func TestChallengeCheck(t *testing.T) {
	c := Challenge{Answer: "Mixed"}
	if !Check(c, "  MIXED ") {
		t.Fatal("normalization failed")
	}
	if Check(c, "Apples") {
		t.Fatal("wrong answer accepted")
	}
	if Check(c, "") {
		t.Fatal("empty answer accepted")
	}
}
func TestStatuses(t *testing.T) {
	if !ValidStatus("Under Review") || ValidStatus("approved") {
		t.Fatal("status allowlist failed")
	}
}
