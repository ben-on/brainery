# Brainery — frontend only

Brainery is a standalone React + TypeScript + Vite website. It needs no Go API, database, administrator account, cloud account or server-side application. It preserves the teal-and-ink branding, public pages, six-month curriculum and six interactive Brain Gym challenges.

## Run locally

With Node **22.12 or newer**:

```sh
cd frontend
npm ci
npm run dev -- --port 5173 --strictPort
```

Open http://localhost:5173. Docker is optional. To serve the production build using Docker instead:

```sh
docker compose up --build -d
```

Compose runs **one static frontend service** on port 5173. `docker compose down` stops it. No environment credentials are required.

## Change form links and contact information

Edit **`frontend/public/site-config.json`**:

```json
{
  "applicationFormUrl": "",
  "contactFormUrl": "",
  "contactEmail": "",
  "contactPhone": "",
  "contactLocation": ""
}
```

Paste your real Google Forms share links into `applicationFormUrl` and `contactFormUrl`, keeping the quotes. Both shortened `https://forms.gle/...` links and full `https://docs.google.com/forms/...` links work. Other HTTPS form providers can also be used. Use responder/share links, not editing links. Configure who may respond and what information is collected in Google Forms itself. Review responses there or in your linked spreadsheet.

Leave unknown fields empty. The website shows a clear availability message when a form link is absent. It never simulates a submission or confirms that an external form was submitted. Configured forms open in a new tab; this website does not collect enrollment or inquiry information directly.

**Config edits do not require rebuilding:** the browser reads `/site-config.json` on each page load. Refresh the website after editing. Docker Compose mounts this file read-only into the static container. On a static hosting service, edit/re-upload the deployed `site-config.json` file (or redeploy the site if that host requires it). This is public configuration: **never put secrets, passwords, API keys, private records or private form links in it.**

## Educational content

Edit these files, then rebuild:

* `frontend/src/content/curriculum.json`: six curriculum modules, topics, skills, exercises and outcomes.
* `frontend/src/content/challenges.json`: public practice problems, hints, answers, explanations and options. Only published challenges are displayed.
* `frontend/src/content/program.json`: flagship program title and description.

`frontend/src/services/content.ts` centralizes content access and answer checking, so a future REST API can be integrated without rewriting page layouts. Brain Gym currently checks answers in the browser, saves no progress and sends no answers to a server. Solutions are inspectable in downloaded frontend files; these are public practice puzzles, not secure assessments.

The current curriculum, published challenges and program information were migrated from the previous local database. No application records, inquiry records, administrator data or credentials are included in frontend content.

## Build, test and deploy

```sh
cd frontend
npm test
npm run build
npm run preview
```

Publish `frontend/dist/` to a static host. The build creates entry files for public routes so direct visits and refreshes work. Hosts with SPA fallback may also serve `index.html` for unknown paths. Nginx in the optional Docker image already provides this fallback. For Nginx, `/site-config.json` uses `Cache-Control: no-store`; use equivalent cache behavior on another host.

The optional `frontend/.env.example` documents `SITE_URL`, used when generating the sitemap. Copy it to `frontend/.env` and set your public origin before building. It is a **build-time** option; the editable form/contact settings stay in `public/site-config.json`. For Docker, use `docker compose build --build-arg SITE_URL=https://your-domain frontend`. The default is http://localhost:5173.

Google Fonts is optional; local font fallbacks remain usable without it. External forms require internet access, but curriculum and puzzle interactions do not require a backend. There is no `/admin` route or API proxy.

## Removed services

The Go backend, SQL migrations, API client, database/admin configuration and admin UI have been removed from this project. The old API and database containers are stopped and removed during migration. The pre-existing PostgreSQL Docker volume is left untouched, so previous local submissions are not destroyed; it is not mounted or used by this frontend. Historical backend source can be retrieved from Git history if needed later.

## Who we are and founder profiles

The new `/who-we-are` page introduces the two co-founders and explains Brainery’s purpose and brain-training approach. It is linked from the main navigation. `/about` remains available for the broader educational philosophy.

Founder profiles live in `frontend/src/content/team.json`: edit `name`, `role`, `summary`, `highlights`, `image` and optional `imagePosition`. The two supplied portraits are referenced directly from `frontend/public/`. Image paths are case-sensitive on many static hosts. Leave `image` empty to show the fallback portrait placeholder. Rebuild after changing these content files.

The academy’s origin story and shared founder introduction live in `frontend/src/content/story.json`. The site welcomes young people worldwide; references to Africa and Ethiopia describe the founders’ teaching background rather than an enrollment restriction.

Enrollment is open to young learners regardless of age or grade, including college entrants and college freshers. There are no Junior/Senior tracks. When setting up external application forms, allow learners to apply for themselves and provide parent/guardian guidance when someone is applying for a child.

## GitHub Pages

The `.github/workflows/deploy.yml` workflow tests, builds and deploys the frontend on each push to `main`. In GitHub repository **Settings > Pages**, choose **GitHub Actions** as the source. The default project address is https://ben-on.github.io/brainery/.

The workflow gets the deployment URL and base path from GitHub Pages. Local development and Docker continue using `/`. For a manual project-site build, set `VITE_BASE_PATH=/brainery/` and `SITE_URL=https://ben-on.github.io/brainery/` before `npm run build`. The build creates static entry files for all public routes, a 404 page and a sitemap in `dist/`, so direct links and refreshes work without server rewrites. These entry files load the React app; they are not pre-rendered page content.

Change Google Form links in `frontend/public/site-config.json`, commit and push to `main` to publish the updated configuration. The entire deployed website, including this configuration, is public. A future REST API must be hosted separately.
