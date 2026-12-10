# Roadmap

Mark items `[x]` as they are finished. Keep milestones small enough to demo.
Every feature is developed on its own branch (`feature/<name>`).

## M0. Repo and scaffolding

- [x] Create git repo, `.gitignore`, `README.md`
- [x] `backend/`: Spring Boot 3.x, Java 21, Maven; deps: web, validation, data-jpa, security, oauth2-resource-server, flyway, postgresql, actuator, springdoc (written by hand, **build not yet verified**, see HANDOFF.md)
- [x] `frontend/`: Vite + Vue 3 + Vue Router + Pinia + Tailwind (written by hand, **install/build not yet verified**, see HANDOFF.md)
- [x] Docker Compose for PostgreSQL (dev) (`compose.yaml`, not run in the workspace)
- [x] CI: build and test backend and frontend (`.github/workflows/ci.yml`, GitHub Actions)

## M1. Booth core in the browser (no backend needed)

Goal: demo the full guest experience with a webcam.

- [ ] `useCamera` composable: list devices, pick device, start/stop stream, permission errors
- [ ] `useCountdown` composable: 3 / 5 / 10 seconds
- [ ] Live mirrored preview + countdown overlay
- [ ] Capture a frame to canvas at the highest available resolution
- [ ] Review screen: Retake / Accept
- [ ] Booth state machine (see DESIGN.md)

## M2. Background replacement

- [ ] MediaPipe segmentation in a composable (`useSegmentation`)
- [ ] Compositor: person mask + chosen background on canvas
- [ ] Optional chroma key mode (green screen) with adjustable threshold
- [ ] Performance check on the target kiosk PC (target 20+ fps preview)

## M3. Backend foundation and admin

- [ ] Flyway migrations: users, events, backgrounds, booth_settings, photos, devices, refresh_tokens, print_jobs
- [ ] Auth: login, refresh (rotating, hashed), logout; method security
- [ ] Admin CRUD: events, backgrounds (upload, validate type/size, thumbnail), booth settings
- [ ] Central error handling with `ProblemDetail` (baseline handler exists from M0)
- [ ] Admin UI: login, events, backgrounds, settings
- [ ] Booth loads its config and backgrounds from the API using a device token

## M4. Save photos and thermal printing

- [ ] `POST /booth/photos` stores the composed image
- [ ] Print pipeline: resize to printer width, grayscale, Floyd-Steinberg dithering, ESC/POS raster
- [ ] `PrinterTransport` interface with first implementation (USB or network, depending on the printer)
- [ ] Print queue with status (`QUEUED`, `PRINTING`, `DONE`, `FAILED`) and retry
- [ ] Admin: printer settings, test print, reprint from the gallery
- [ ] Layouts: single photo, 3-shot strip, header/footer text and logo

## M5. Two-screen mode and kiosk polish

- [ ] Pose monitor route (`/booth/display`) synced with the touchscreen route (`/booth/control`) via `BroadcastChannel`
- [ ] Fullscreen, idle/attract screen, auto-reset after inactivity
- [ ] Chrome kiosk launch script (Windows/Linux), auto-start on boot
- [ ] Offline resilience: booth works with no internet

## M6. Gallery, sharing and ops (optional)

- [ ] Admin gallery with filters, delete, download as zip
- [ ] QR code per photo with a short-lived download link
- [ ] Print and photo counters per event
- [ ] Backups of the database and image folder
- [ ] DSLR still capture via `gphoto2` (Linux) or digiCamControl (Windows) behind a `CameraCaptureService`

## Later ideas

- Phone camera support (bridge apps)
- Cloud sync and online gallery
- Email / SMS delivery
- Multi-booth management

## Definition of done (every feature)

- Input validated, errors handled, loading / empty / error states in the UI
- No JPA entities returned from the API (DTO records only)
- Tests: services (JUnit 5 + Mockito), controllers (`@WebMvcTest`), repositories (Testcontainers), components (Vitest)
- Accessibility basics: labels, focus, large touch targets on booth screens
- Docs updated: `DESIGN.md` and `HANDOFF.md`
