# Handoff

Use this file to continue the project in a new chat, session or account. Update it at the end of every work session and commit it on the feature branch.

Last updated: 2026-12-10

Repo: https://github.com/ilart0708/Cells-PhotoBooth
Current branch: `feature/m0-dev-infra` (stacked on `feature/m0-frontend-scaffold`, open as PR #2; backend scaffold merged via PR #1). Merge PR #2 first, then the dev-infra PR.

## Project in one paragraph

A web-based photo booth. A real camera (USB webcam or DSLR via HDMI capture card) is the primary camera. Guests pick a background, choose a 3 / 5 / 10 second countdown, pose while watching a monitor, and a thermal printer prints the photo. Spring Boot serves the API and prints; Vue 3 provides both the guest booth UI and the admin UI.

## Status

- [x] Requirements refined
- [x] Architecture, flows, data model and API designed (`DESIGN.md`)
- [x] Roadmap written (`ROADMAP.md`)
- [x] UI/UX design in Canva, CELLS style (see "Design links")
- [x] M0 backend scaffold, merged to `main` (PR #1). The user reported `mvn verify` passing locally on Windows after the Docker fix below.
- [x] M0 frontend scaffold written on `feature/m0-frontend-scaffold`, PR #2 open (NOT install/build-verified yet, see "Known gaps")
- [x] M0 Docker Compose for PostgreSQL + GitHub Actions CI on `feature/m0-dev-infra` (not run in the workspace; CI on the PR is the first real check)
- [ ] Verify + merge PR #2 and the dev-infra PR  <- NEXT
- [ ] M1 booth core (camera, countdown, capture)

### What exists in `backend/`

- `pom.xml`: Spring Boot 3.5.7, Java 21, springdoc 2.8.9. Dependencies: web, validation, data-jpa, security, oauth2-resource-server, actuator, flyway (+ postgresql module), postgresql, springdoc; test: spring-boot-starter-test, spring-security-test, Testcontainers (postgresql)
- `PhotoboothApplication` (with `@ConfigurationPropertiesScan`)
- `application.yml`: env-driven datasource (`DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, defaults `localhost:5432/photobooth`), `open-in-view=false`, `ddl-auto=validate`, Flyway on, virtual threads, multipart limits, page size cap 100, actuator `health,info`, springdoc toggle `OPENAPI_ENABLED`
- `common/config/SecurityConfig`: stateless, CSRF off (token API), default deny, only `GET /actuator/health` is public, BCrypt `PasswordEncoder`, `@EnableMethodSecurity`. No authentication mechanism is configured yet, so every other request returns 401/403 until M3 adds JWT.
- `common/error/GlobalExceptionHandler` (ProblemDetail, validation errors, 404, generic 500) and `ResourceNotFoundException`
- Empty module packages with `package-info.java`: `auth`, `event`, `background`, `booth`, `photo`, `print`
- `db/migration/V1__baseline.sql`: placeholder (`SELECT 1;`)
- `PhotoboothApplicationTests`: context test with a Testcontainers PostgreSQL (needs Docker)

### What exists in `frontend/`

- Vite 7 + Vue 3.5 + Vue Router 4 + Pinia 3 + Tailwind CSS 4 (CSS-first, `@tailwindcss/vite` plugin, no `tailwind.config.js`), plain JavaScript, `<script setup>`
- `vite.config.js`: `@` alias to `src/`, dev proxy `/api` -> `http://localhost:8080`, Vitest (jsdom) configured in the same file
- Router (all lazy): `/` -> `/booth`, `/booth` (`IdleView`), `/admin/login` (placeholder), catch-all 404. Auth guards come in M3.
- `api/http.js`: fetch wrapper, Bearer token support, `ApiError` carrying the backend `ProblemDetail`
- `stores/settings.js`: Pinia setup store (idle timeout, allowed timers, `applyConfig`)
- `components/BigButton.vue`: 56 px+ touch target, visible focus
- Tests (Vitest + Vue Test Utils): settings store, `IdleView`, `request()`
- Scripts: `npm run dev`, `build`, `preview`, `test`

### Dev infra (`feature/m0-dev-infra`)

- `compose.yaml`: `postgres:17-alpine`, db/user/password `photobooth` (same defaults as `application.yml`), port bound to `127.0.0.1:5432`, named volume `postgres-data`, `pg_isready` healthcheck. Overrides via `.env` (template: `.env.example`).
- Root `.gitignore`: `.env`, IDE and OS files.
- `.github/workflows/ci.yml`: on push to `main` and on every PR. Job `backend`: Temurin 21, Maven cache, `mvn -B -ntp verify` (Testcontainers uses the runner's Docker). Job `frontend`: Node 22, `npm ci` if a lockfile exists, otherwise `npm install`, then `npm test` and `npm run build`.

### Known gaps (read before continuing)

1. **The frontend was never installed, built or run.** The cloud workspace cannot reach the npm registry, so the files were written by hand and there is no `package-lock.json`. First thing to do locally: `cd frontend && npm install && npm test && npm run build`, then commit the generated `package-lock.json`. Fix anything it reports. Dependency versions are caret ranges (Vite 7, Vitest 3, Tailwind 4, etc.) that I could not check against the registry.
2. **No Maven wrapper in the repo.** Run `cd backend && mvn -N wrapper:wrapper` locally and commit `mvnw`, `mvnw.cmd`, `.mvn/wrapper/`. The README quick start uses plain `mvn` until then.
3. **Testcontainers vs Docker Engine 29+** (`client version 1.32 is too old`, shown as `Could not find a valid Docker environment`). Fixed on `feature/m0-dev-infra` by pinning `<testcontainers.version>1.21.4</testcontainers.version>` in `backend/pom.xml` (Boot 3.5.7 manages 1.21.3). CI on GitHub hit the same error before the pin. Once this is merged, the local `~/.docker-java.properties` (`api.version=1.44`) workaround should no longer be needed; delete it to confirm.
4. **Spring Boot is pinned to 3.5.7** without checking for a newer 3.x or the Boot 4 line. Bump the parent version in `pom.xml` if you want the latest.
5. **CI has not run yet.** It runs when the dev-infra PR is opened. Because this branch contains the frontend scaffold, the `frontend` job is the first real `npm install`/test/build. Fix whatever it reports on `feature/m0-frontend-scaffold` (then rebase dev-infra) or directly on dev-infra if it is infra-only.
6. **No npm cache in CI** until `frontend/package-lock.json` is committed; then add `cache: npm` and `cache-dependency-path: frontend/package-lock.json` to `setup-node`, and switch backend CI to `./mvnw` once the wrapper exists.
7. `flyway-database-postgresql` is included because recent Flyway versions need it for PostgreSQL. Remove it if it turns out to be unnecessary.

## Design links (Canva)

- Booth screens, first pass (8 pages): https://canva.link/6vg0i1ybbc9qimt
- Complete UI/UX set (21 pages: sitemap and flow, foundations, 9 booth screens plus error states, 9 admin modules, responsive notes): https://canva.link/0j3pzumhttqi81u
- Style source: `CELLS Design System Guide.md` in the claude.ai Project (navy #0E2250, gold #D4AF37, Montserrat + Inter). No Canva brand kit exists; the tokens were passed in the brief.
- Status: generated, not yet reviewed by the owner. Treat as visual direction, adjust after review.

### Screen to route to Vue view map

| Design page | Route | View |
|---|---|---|
| Booth idle | /booth/control | IdleView |
| Choose background | /booth/control | BackgroundPickerView |
| Choose timer | /booth/control | TimerPickerView |
| Countdown (touch) | /booth/control | CountdownView |
| Pose monitor | /booth/display | DisplayView |
| Review | /booth/control | ReviewView |
| Saving, printing, done, errors | /booth/control | DoneView (+ error states) |
| Admin login | /admin/login | LoginView |
| Events, event form | /admin/events | EventsView |
| Backgrounds | /admin/backgrounds | BackgroundsView |
| Printer, booth settings, devices | /admin/settings | SettingsView |
| Gallery, photo detail | /admin/gallery | GalleryView |

## Decisions made

- Stack: Java 21, Spring Boot 3.x, Maven, PostgreSQL, Flyway; Vue 3 (JavaScript, Composition API), Pinia, Vue Router, Tailwind, Vite
- Phone camera support is removed from v1 (phone apps have paid tiers). Only webcams and HDMI capture cards.
- Camera, countdown, background removal and composition run in the browser. The final image is uploaded.
- Printing runs on the Spring Boot service on the booth PC (ESC/POS), not from the browser.
- Booth uses a device token; admin uses JWT login.
- Everything is configured and operated in the web app; only the printer needs the local service.
- UI/UX designs are made in Canva using the CELLS design system.
- Software cost is zero; hardware (camera/capture card, thermal printer, monitor, PC, lighting) is the only cost.
- User confirmed the local development environments are already set up (2026-12-01).
- Git: every new feature gets its own branch (`feature/<name>`); HANDOFF.md is updated and committed with each branch.

## Conventions to follow

- Backend: use the `java-back-end-senior-skill` guidance. Controller -> service -> repository, DTO records, constructor injection, Bean Validation, `ProblemDetail` errors, Flyway, `open-in-view=false`, lazy associations, default-deny security.
- Frontend: use the `vue-js-front-end-senior-skill` guidance. `<script setup>`, Pinia setup stores, composables named `useXxx`, Tailwind mobile-first, cleanup in `onUnmounted`, loading/empty/error states.
- Always keep this file updated and create a new handoff entry when work stops.
- Always create a new branch for each new feature.

## Open questions

1. Thermal printer model and paper width (58 mm or 80 mm)? Decides the `PrinterTransport` implementation.
2. Camera type: USB webcam, or mirrorless/DSLR with capture card?
3. Kiosk OS: Windows, Mac or Linux?
4. Must it work fully offline at events?
5. Layouts: single photo, 3-shot strip, or both?
6. Database: PostgreSQL on the booth PC, or something lighter?
7. Canva designs: any screens to change before they are built as Vue components?

## Next steps

1. Check the CI result on the dev-infra PR. Locally, on `feature/m0-frontend-scaffold`: `cd frontend && npm install && npm test && npm run build`. Commit `package-lock.json` and any fixes, push, merge PR #2.
2. Locally: `docker compose up -d`, then `cd backend && mvn spring-boot:run`; check `http://localhost:8080/actuator/health` shows `UP`. Merge the dev-infra PR (after PR #2; GitHub shrinks its diff automatically).
3. Add the Maven wrapper (see Known gaps 2) on a small branch such as `feature/backend-maven-wrapper`, and switch CI to `./mvnw`.
4. Owner reviews the Canva designs; then translate them into Tailwind tokens (CELLS colors and fonts) and Vue views.
5. Then M1 (camera, countdown, capture) as a standalone frontend demo, on its own branch.

## Prompt to continue in a new session or account

Paste this into the new chat, together with the contents of `README.md`, `DESIGN.md`, `ROADMAP.md` and this file (or point the session at the GitHub repo above):

> I am continuing a project called Photobooth (repo: ilart0708/Cells-PhotoBooth). Read README, DESIGN, ROADMAP and HANDOFF. Use the Java back-end senior skill for backend work and the Vue.js front-end senior skill for frontend work. Create a new branch for every new feature. Continue from the "Next steps" in HANDOFF.md, follow the conventions listed there, and at the end of the session update HANDOFF.md in git with what changed, decisions made, and the next steps.

## Session log

- 2026-12-01: Requirements refined; wrote README, ROADMAP, DESIGN, HANDOFF. No code yet.
- 2026-12-01 (session 2): Created `feature/m0-backend-scaffold`. Spring Initializr and Maven Central were unreachable from the workspace, so the Spring Boot project was written by hand to match the Initializr output for the M0 dependency list, plus baseline security, ProblemDetail handler, application.yml, module packages and a Testcontainers context test. Docs added to the repo. Not compiled in the workspace; the user later ran `mvn verify` locally and it passed after the Docker/Testcontainers workaround. PR #1 merged.
- 2026-12-01 (session 2, continued): Created `feature/m0-frontend-scaffold` from `main`. npm was unreachable from the workspace, so the Vite + Vue 3 + Router + Pinia + Tailwind 4 scaffold was written by hand (config, router, API client, settings store, `BigButton`, placeholder views, Vitest smoke tests). Not installed or built; no lockfile.
- 2026-12-01 / 2026-12-08: Canva designs made (8-page first pass, then the complete 21-page UI/UX set). Recorded in the claude.ai Project copy of HANDOFF; merged into this file on 2026-12-10.
- 2026-12-10: PR #2 opened for the frontend scaffold. Created `feature/m0-dev-infra` stacked on it: `compose.yaml` (PostgreSQL 17), `.env.example`, root `.gitignore`, GitHub Actions CI (backend verify, frontend test + build). README and ROADMAP updated. npm and Docker are not reachable from the workspace, so nothing was run here; CI is the first check. First CI run: frontend passed (first real npm install/test/build of the scaffold); backend failed on the Testcontainers/Docker 29 issue, fixed by pinning Testcontainers 1.21.4.
