# Frontend-only conversion — 3 December 2026

The site is a static React application. Public curriculum, program information and all six published practice challenges were migrated to local JSON content. The shared teal-and-ink styling and supplied logo were preserved.

Validation covers:

* Production TypeScript/Vite compilation.
* Ten interaction tests: navigation without admin access, six curriculum modules without network calls, six verified challenge answers, short-answer and multiple-choice feedback, hints, next actions, category filtering, external application/inquiry links, missing configuration, configuration retry and unsafe URL rejection.
* The npm installation audit reported zero vulnerabilities.
* The frontend runs independently through the single-service Docker Compose configuration; no API proxy, Go process or PostgreSQL container is needed.

Application and inquiry URLs are deliberately empty until Brainery supplies real links. This produces clear availability messages, not placeholder submissions. Runtime settings are in `frontend/public/site-config.json`; no rebuild is needed after changing the deployed configuration file.

Previous local database records remain in the existing, unused Docker volume. They are not exported into public frontend assets. Backend source, credentials/configuration and the admin UI were removed from the active project. Git history retains previously committed code.

## Founder profiles and worldwide audience — 15 December 2026

The Who we are page now uses Beniyam Bezabih and Bahailu Belachew’s supplied portraits and professional backgrounds. The academy story explains their teaching experience, motivation for early problem-solving practice, thoughtful technology use, and peer collaboration. Audience messaging across the homepage, purpose, program, curriculum, contact, FAQs and metadata now welcomes young people worldwide.

All 15 frontend tests and production builds passed. Browser QA confirmed both portraits loaded, the correct names and experience appeared, the new story rendered, and international homepage/footer copy was visible. Desktop and 390px mobile layouts were checked; the founder cards and story columns stacked correctly with no horizontal overflow.

## GitHub Pages preparation — 2026-12-15

- Added an automatic build/test/deploy workflow for `main` and manual dispatch.
- Made router, logo, portraits and runtime configuration work beneath the Pages project path.
- Builds now create public route entry files, a 404 page and a deployment-aware sitemap directly in `dist/`.
- All 15 frontend tests and the Node 22 production build passed.
- A static HTTP preview under `/brainery/` returned 200 for 17 routes/assets and referenced entry assets. Browser checks confirmed both portraits and logos loaded, a direct founder-page refresh rendered correctly, and navigation to Apply loaded the runtime configuration.
- GitHub Pages creation returned 422: the current Free plan does not support Pages for this private repository. Repository visibility remains private; publishing awaits the owner's choice about visibility or plan.
