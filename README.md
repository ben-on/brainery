# Brainery

A local-first educational website for an Ethiopian company focused on independent thinking. React + TypeScript + Vite, Go + Chi, and PostgreSQL + pgx. No hosted services, payments, student accounts or online code execution.

## Quick start with Docker

Requirements: Docker Desktop with the Linux engine running, Docker Compose, and free ports 5173, 8080 and 5432.

1. Copy `.env.example` to `.env`.
2. Set `POSTGRES_PASSWORD` to a long URL-safe password, `ADMIN_EMAIL` to your administrator email, and `ADMIN_PASSWORD` to a unique password of at least 12 characters. These values are deliberately not supplied in source.
3. Run `docker compose up --build -d` from this directory.
4. Open http://localhost:5173. Administration is at http://localhost:5173/admin.

The API waits for PostgreSQL, applies the idempotent SQL migration and seeds all six curriculum modules and six verified challenges. Existing challenges and settings are preserved on restart. Administrator bootstrap creates a missing account only; changing an existing account’s environment password does not reset it. Add an administrator with a different email if necessary, or update its bcrypt hash through a trusted database maintenance workflow.

Useful commands:

```sh
docker compose logs -f api
docker compose ps
docker compose down
```

`down` preserves the database volume. Removing the volume deletes applications and inquiries; back up before doing that. This project does not send email: successful submissions are stored for administrators to review.

## Independent development

Requirements: Go 1.27 or newer (verified with Go 1.27.4), Node 22.12 or newer, npm and PostgreSQL 16 or newer. Docker images use Go 1.27, Node 22 and PostgreSQL 16.

Start the database with `docker compose up db -d`. Export the environment variables from your private `.env` in your current shell. The Go process reads the process environment, not `.env` automatically. Set `DATABASE_URL` to your actual password and local database connection, for example `postgresql://brainery:YOUR_PASSWORD@localhost:5432/brainery?sslmode=disable`.

```sh
cd backend
go mod download
go run ./cmd/api
```

In a second terminal:

```sh
cd frontend
npm ci
npm run dev
```

Vite runs at http://localhost:5173 and proxies `/api` to http://localhost:8080. `API_PROXY_TARGET` overrides the API target. Browser requests stay on the frontend origin; do not add permissive CORS. `PUBLIC_ORIGIN` must match the browser origin exactly. Keep port 5173 free rather than accepting Vite’s fallback port.

On PowerShell, set individual variables with `$env:ADMIN_EMAIL='your-address'` and similarly for the other settings. To import a trusted, simple `.env` file (unquoted values only):

```powershell
Get-Content .env | Where-Object { $_ -match '^[A-Z_]+=' } | ForEach-Object {
  $pair = $_.Split('=', 2)
  [Environment]::SetEnvironmentVariable($pair[0], $pair[1], 'Process')
}
```

`go run ./cmd/api setup` applies migrations, seeds content and bootstraps the administrator without starting the server. Run it from `backend/`. `Makefile` provides `up`, `down`, `backend`, `frontend`, `setup` and `test` shortcuts on machines with Make.

## Tests and builds

```sh
cd backend
go test ./...
go build ./cmd/api
cd ../frontend
npm test
npm run build
```

Backend integration tests are opt-in and use a **dedicated disposable database**, never your real enrollment database:

```sh
docker compose exec db createdb -U brainery brainery_test
# Export TEST_DATABASE_URL using your local PostgreSQL credentials and /brainery_test.
cd backend
go test ./... -count=1
```

Tests verify validation, challenge normalization, status allowlists, rate limiting and origin enforcement. PostgreSQL integration tests exercise persistence, idempotent application submission, contact submission, admin login/logout, unauthorized access, CSRF enforcement, application status updates, challenge creation and public answer privacy. Frontend tests exercise accessible mobile navigation, form validation, curriculum expansion, loading/errors and challenge hints/checking/next actions. They do not replace browser QA.

## Content and structure

* `frontend/src/pages`: home, about, program, curriculum, Brain Gym, admissions, contact, privacy, admin and 404.
* `frontend/src/components`, `features`, `layouts`, `services`, `types`, `styles`: shared UI, interactions, layout, typed API client and design system.
* `backend/internal`: HTTP handlers, security middleware, validation/domain models, services, PostgreSQL repositories and configuration.
* `backend/migrations/001_init.sql`: relational schema, constraints, indexes and admin sessions.
* `backend/cmd/api/seed.json`: editable initial curriculum and challenges. This is private server content and includes solutions; never copy it into frontend public assets. Seed changes do not overwrite existing database content. Use SQL migrations for curriculum updates and admin challenge management for live challenges.

No tuition, dates, achievements or official contact details are invented. Contact settings are initialized from `CONTACT_EMAIL`, `CONTACT_PHONE`, `CONTACT_LOCATION` when absent, then edited in the dashboard. Optional Google Fonts improve typography; the site remains usable with local sans-serif fallbacks if offline.

## API

All routes use `/api/v1`. Errors use `{ "error": { "message": "..." } }`. Payloads are limited to 32 KiB.

Public routes: `GET /health`, `/program`, `/curriculum`, `/settings`, `/challenges`, `/challenges/{id}`; `POST /challenges/{id}/check` with `{answer}`; `POST /applications`; `POST /contact`.

Application fields: `parent_name`, `email`, `phone`, `grade` (7–12), `track` (`Junior` for 7–9, `Senior` for 10–12), `experience`, `comments`, `consent` (true), `submission_key` (16–100 characters), `website` (empty spam trap). Contact fields: `name`, `email`, `subject`, `message`, `submission_key`, `website`. The UI uses a random key per mounted form and preserves it through network retries; the database makes that key unique. A fresh page load creates a new key.

Admin: `POST /admin/login`, `POST /admin/logout`, `GET /admin/me`, `/admin/dashboard`, `/admin/applications`, `/admin/applications/{id}`, `/admin/contacts`, `/admin/challenges`, `/admin/settings`; `PATCH /admin/applications/{id}` with `{status}`; `PATCH /admin/contacts/{id}` with `{resolved}`; `POST /admin/challenges`, `PUT /admin/challenges/{id}`, `DELETE /admin/challenges/{id}`, `PUT /admin/settings`.

Application list supports `grade`, `status`, `page`; contact list supports `page`. Pages contain 20 results and return `{items,total}`. Public challenge responses omit answer and explanation; checking returns `{correct,explanation}`. No code is executed.

Login sets an eight-hour HTTP-only SameSite Strict cookie. `/admin/me` returns the CSRF token; authenticated writes require `X-CSRF-Token`. Tokens are random and session tokens are hashed at rest. Admin passwords use bcrypt. Queries are parameterized. Authentication and public submission routes are rate limited per remote IP and route. The spam trap and rate limits provide basic abuse prevention.

## Deployment and operational setup

Use a TLS reverse proxy, set `PUBLIC_ORIGIN` to the HTTPS origin and `COOKIE_SECURE=true`, use a private database network and managed backups, and keep secrets outside Git. Compose binds ports to loopback for local use. For a public deployment, configure the proxy deliberately. The current rate limiter sees the immediate peer IP; behind Nginx, visitors share the proxy’s limits. Before public launch configure per-client limiting at the trusted edge rather than trusting arbitrary forwarded headers in the API. Limits are in memory and reset on restart; use edge or durable limiting if scaling.

`SITE_URL=https://your-real-domain` during `npm run build` generates the production sitemap (default is the local development URL). Set it in your build environment; for Docker use `docker compose build --build-arg SITE_URL=https://your-real-domain frontend`. `robots.txt` excludes admin; authentication, not robots, protects private records. Open Graph title/description are included; individual page titles update on navigation. The frontend is a client-rendered SPA; server-side rendering can be added if search indexing becomes a priority.

Before enrolling real students, Brainery should decide retention/deletion procedures, response ownership and actual privacy terms. Administrators can review records; this MVP has no automated retention service, password reset email or audit trail. Data access/deletion requests are handled by the team through the contact workflow and trusted database maintenance. No legal compliance certification is claimed.


