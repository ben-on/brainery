# Local verification — 25 November 2026

Completed on Windows with Docker Desktop, Go 1.27.4 and Node 22 in Docker.

* Go unit tests passed for validation, challenge checking, allowed statuses, rate limits and origin checks.
* PostgreSQL integration tests passed for application/contact persistence, duplicate submission keys, administrator authentication/authorization/logout, CSRF enforcement, application status changes, challenge creation and answer privacy.
* All seven React interaction tests passed with the final upgraded dependencies.
* TypeScript and the Vite production build passed. Both Docker images built successfully and all three Compose services started.
* Browser QA covered the interactive hero, challenge navigation and server-side answer checking, an actual enrollment submission, an actual contact submission, mobile navigation and expandable curriculum modules.
* Responsive layouts were visually inspected at 1440px and 390px widths. The mobile curriculum had no horizontal overflow.
* PostgreSQL confirmed that the browser-created enrollment and inquiry persisted. Existing-administrator API checks confirmed login, access to the browser-created application, a persisted status update and logout.
* Public challenge retrieval returned six challenges without answer fields. Curriculum retrieval returned all six modules. Health and SPA deep-link requests succeeded through Nginx.
* The updated npm dependency audit reported zero vulnerabilities. Go’s govulncheck reported no vulnerabilities.

The administrator dashboard is connected and covered by API/integration tests. An additional browser admin-login check was not completed: automatic approval review rejected creating a separate temporary privileged QA account. Existing administrator API checks were used instead. No additional QA administrator was created.

Two clearly named synthetic browser test records remain in the local database (`Browser Test Parent` and `Browser QA Parent`, both using `browser-test@example.test`). They contain no real student data. The test application was moved to Under Review during verification.

The README documents deployment configuration and remaining operational decisions, including retention procedures and trusted-edge rate limiting. This is a working local MVP, not a claim of production legal or operational readiness.
