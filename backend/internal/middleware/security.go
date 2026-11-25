package middleware

import (
	"net"
	"net/http"
	"strings"
	"sync"
	"time"
)

type bucket struct {
	n     int
	until time.Time
}
type Limiter struct {
	mu    sync.Mutex
	items map[string]bucket
}

func NewLimiter() *Limiter { return &Limiter{items: map[string]bucket{}} }
func (l *Limiter) Limit(n int, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		ip, _, _ := net.SplitHostPort(r.RemoteAddr)
		key := ip + ":" + r.URL.Path
		l.mu.Lock()
		now := time.Now()
		if len(l.items) > 10000 {
			for k, v := range l.items {
				if now.After(v.until) {
					delete(l.items, k)
				}
			}
		}
		b := l.items[key]
		if now.After(b.until) {
			b = bucket{until: now.Add(time.Minute)}
		}
		b.n++
		l.items[key] = b
		l.mu.Unlock()
		if b.n > n {
			w.Header().Set("Retry-After", "60")
			http.Error(w, `{"error":{"message":"Too many requests. Please try again in a minute."}}`, 429)
			return
		}
		next.ServeHTTP(w, r)
	})
}
func Security(origin string, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("X-Frame-Options", "DENY")
		w.Header().Set("Referrer-Policy", "strict-origin-when-cross-origin")
		w.Header().Set("Cache-Control", "no-store")
		if strings.HasPrefix(r.URL.Path, "/api/") && r.Method != "GET" && r.Method != "HEAD" {
			if o := r.Header.Get("Origin"); o != "" && o != origin {
				http.Error(w, `{"error":{"message":"Origin not allowed"}}`, 403)
				return
			}
		}
		next.ServeHTTP(w, r)
	})
}
