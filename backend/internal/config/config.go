package config

import (
	"fmt"
	"os"
)

type Config struct {
	Database, Address, Origin, AdminEmail, AdminPassword string
	Secure                                               bool
}

func Load() (Config, error) {
	c := Config{Database: os.Getenv("DATABASE_URL"), Address: os.Getenv("API_ADDR"), Origin: os.Getenv("PUBLIC_ORIGIN"), AdminEmail: os.Getenv("ADMIN_EMAIL"), AdminPassword: os.Getenv("ADMIN_PASSWORD"), Secure: os.Getenv("COOKIE_SECURE") == "true"}
	if c.Database == "" {
		return c, fmt.Errorf("DATABASE_URL is required")
	}
	if c.Address == "" {
		c.Address = ":8080"
	}
	if c.Origin == "" {
		c.Origin = "http://localhost:5173"
	}
	if (c.AdminEmail == "") != (c.AdminPassword == "") {
		return c, fmt.Errorf("set ADMIN_EMAIL and ADMIN_PASSWORD together")
	}
	if c.AdminPassword != "" && len(c.AdminPassword) < 12 {
		return c, fmt.Errorf("ADMIN_PASSWORD must contain at least 12 characters")
	}
	return c, nil
}
