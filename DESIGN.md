# Design

## 1. Architecture

```mermaid
flowchart LR
  subgraph Booth PC
    B[Chrome kiosk: Vue SPA]
    S[Spring Boot service]
    DB[(PostgreSQL)]
    FS[(Image folder)]
    P[Thermal printer]
  end
  CAM[USB webcam / HDMI capture card] --> B
  B -- REST + JWT --> S
  S --> DB
  S --> FS
  S -- ESC/POS --> P
  M[Pose monitor] --- B
  A[Admin browser] -- REST + JWT --> S
```

- The Vue SPA runs in Chrome kiosk mode on the booth PC. Camera access uses `getUserMedia` (works on `localhost` or HTTPS).
- Spring Boot runs on the same PC. This gives direct printer access and keeps the booth working offline.
- The admin can use the same SPA from any browser on the network (`/admin`).

### Decisions

| Topic | Decision | Why |
|---|---|---|
| Camera | Browser `getUserMedia` | No extra software for USB webcams and capture cards |
| Background removal | Client side (MediaPipe) | Low latency, no server load |
| Image composition | Client side canvas, upload final image | Server stays simple |
| Printing | Server side ESC/POS | Browsers cannot print silently to thermal printers |
| Dithering | Server side (Java) | Same result regardless of browser |
| Auth | JWT for admin, device token for the booth | Booth needs no login screen |
| Language | JavaScript on the frontend, Java 21 on the backend | Per project conventions |
| Schema | Flyway migrations, `ddl-auto=validate` | Reproducible schema |

## 2. Guest booth flow (state machine)

```mermaid
stateDiagram-v2
  [*] --> IDLE
  IDLE --> CHOOSE_BACKGROUND: tap Start
  CHOOSE_BACKGROUND --> CHOOSE_TIMER: background selected
  CHOOSE_TIMER --> COUNTDOWN: 3 / 5 / 10 s selected
  COUNTDOWN --> CAPTURE: reaches 0
  CAPTURE --> REVIEW: frame composed
  REVIEW --> COUNTDOWN: Retake
  REVIEW --> SAVING: Accept
  SAVING --> PRINTING: saved, Print tapped
  SAVING --> DONE: saved, skip print
  PRINTING --> DONE: print job done
  PRINTING --> ERROR: printer failed
  ERROR --> PRINTING: Retry
  DONE --> IDLE: timeout / Finish
  IDLE --> IDLE: inactivity reset
```

Rules:
- Inactivity timeout from any state returns to `IDLE` (configurable, default 60 s).
- The pose monitor always shows the mirrored live preview with the countdown number in very large type.
- Camera permission or device errors show a clear message and a Retry button.

## 3. Admin flow

1. Login at `/admin/login`.
2. Create an event (name, date, default background, allowed timers, layout, header/footer text).
3. Upload backgrounds (PNG/JPG, size limit, auto thumbnail).
4. Configure printer (type, paper width 58 or 80 mm, test print).
5. Register a booth device and copy its device token into the kiosk config.
6. Review gallery, reprint, download, delete.

## 4. Frontend structure (`frontend/src`)

```
api/            http client (axios/fetch wrapper), per-resource modules
router/         routes: /booth/*, /admin/* (lazy loaded, auth guards)
stores/         auth.js, booth.js (state machine), settings.js, gallery.js  (Pinia setup stores)
composables/    useCamera.js, useCountdown.js, useSegmentation.js,
                useCompositor.js, useIdleReset.js, useBoothSync.js
views/booth/    IdleView, BackgroundPickerView, TimerPickerView,
                CountdownView, ReviewView, DoneView, DisplayView
views/admin/    LoginView, EventsView, BackgroundsView, SettingsView, GalleryView
components/     BigButton, BackgroundCard, CountdownOverlay, CameraPreview, ...
```

Conventions: `<script setup>`, Pinia setup stores with `storeToRefs`, API calls in store actions with explicit loading and error state, Tailwind mobile-first, large touch targets (minimum 56 px) on booth screens, clean up streams and timers in `onUnmounted`.

Two-screen mode: `/booth/control` (touchscreen) and `/booth/display` (pose monitor) share state through `BroadcastChannel`, handled in `useBoothSync`.

## 5. Backend structure (`backend/src/main/java/com/example/photobooth`)

```
auth/        AuthController, AuthService, JwtService/config, RefreshToken*
event/       Event entity, EventController, EventService, EventRepository, DTO records
background/  Background*, storage + thumbnail service
booth/       BoothController (config, photos), device token auth
photo/       Photo*, PhotoStorageService
print/       PrintController, PrintService, PrintJob*, DitherService,
             EscPosRenderer, PrinterTransport (interface), UsbPrinterTransport / NetworkPrinterTransport
common/      ProblemDetail handler (@RestControllerAdvice), exceptions, config properties
```

Conventions: controller -> service -> repository, constructor injection, DTO records only, Bean Validation, `@Transactional` in services (`readOnly` for queries), `open-in-view=false`, lazy associations, `@ConfigurationProperties` for settings, no secrets in code.

## 6. Data model

| Table | Key columns |
|---|---|
| `users` | id, email (unique), password_hash (BCrypt), role (`ADMIN`), enabled, created_at |
| `refresh_tokens` | id, user_id, token_hash, expires_at, revoked_at |
| `events` | id, name, event_date, layout, header_text, footer_text, allowed_timers (e.g. `3,5,10`), default_background_id, active |
| `backgrounds` | id, event_id, name, file_path, thumb_path, sort_order, created_at |
| `devices` | id, name, token_hash, last_seen_at, active |
| `photos` | id, event_id, device_id, background_id, file_path, thumb_path, timer_seconds, created_at |
| `print_jobs` | id, photo_id, status (`QUEUED`, `PRINTING`, `DONE`, `FAILED`), attempts, error, created_at, finished_at |
| `printer_settings` | id, transport, address, paper_width_mm, dither_mode, contrast, density |

Use `@Version` on events and settings. Store files on disk; the database keeps paths only.

## 7. REST API (`/api/v1`)

Auth
- `POST /auth/login` returns an access token (short lived) and sets a refresh cookie
- `POST /auth/refresh`, `POST /auth/logout`

Admin (role `ADMIN`)
- `GET/POST /events`, `GET/PUT/DELETE /events/{id}`
- `POST /events/{id}/backgrounds` (multipart), `GET /events/{id}/backgrounds`, `DELETE /backgrounds/{id}`
- `GET/PUT /printer-settings`, `POST /printer-settings/test-print`
- `GET /photos?eventId=&page=&size=`, `DELETE /photos/{id}`, `POST /photos/{id}/reprint`
- `POST /devices` returns the device token once; `GET /devices`

Booth (device token)
- `GET /booth/config` returns the active event, timers, backgrounds, layout
- `POST /booth/photos` (multipart image) returns the photo id
- `POST /booth/photos/{id}/print` creates a print job
- `GET /booth/print-jobs/{id}` returns the status

Public (optional)
- `GET /share/{token}` short-lived photo download link (QR)

Errors use `ProblemDetail`. Collections are paginated with a capped page size.

## 8. Print pipeline

1. Load the saved photo and the layout (single / strip, header, footer).
2. Resize to the printer width: 384 dots for 58 mm, 576 dots for 80 mm.
3. Convert to grayscale, adjust contrast, apply Floyd-Steinberg dithering to 1-bit.
4. Render ESC/POS raster commands and a paper cut.
5. Send through `PrinterTransport`; update `print_jobs` status and retry on failure.

Open point: the transport (USB, serial or network) depends on the printer model.

## 9. Security

- Default deny; `anyRequest().authenticated()`
- BCrypt passwords, login rate limiting, no user enumeration
- Access tokens 5 to 15 minutes, rotating refresh tokens stored hashed
- Device tokens stored hashed; the booth can only call booth endpoints
- Upload validation: content type, magic bytes, size limit, safe file names
- Explicit CORS origins; no wildcard with credentials

## 10. Risks

| Risk | Mitigation |
|---|---|
| Segmentation too slow on old PCs | Chroma key mode, lower mask resolution, benchmark early in M2 |
| Webcam quality | Good lighting; capture-card route for real cameras |
| Printer transport differs by model | `PrinterTransport` interface; confirm the model before M4 |
| Browser camera permission prompts | Kiosk flags and a permanent permission on `localhost` |
| Dithered photos look poor | Tunable contrast and density per printer; test prints in admin |
