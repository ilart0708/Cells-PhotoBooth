# Photobooth

A web-based photo booth. Guests use a real camera (USB webcam, or DSLR/mirrorless through an HDMI capture card) as the primary camera, pick a background, choose a 3 / 5 / 10 second countdown, pose while watching a monitor, and get a photo printed on a thermal printer.

Everything the guest and the admin do happens in the browser (Vue). A small Spring Boot service on the booth PC stores data and drives the thermal printer.

## Features

- Live camera preview, mirrored, on a pose monitor
- Countdown timer: 3, 5 or 10 seconds (admin controls which are available)
- Background replacement (AI segmentation, or green-screen chroma key)
- Admin uploads and manages backgrounds per event
- Thermal printing (ESC/POS), with dithering for black and white output
- Gallery, reprint, and QR download (optional)
- Admin login (JWT); the booth runs as a guest with a device token

## Tech stack

| Layer | Choice |
|---|---|
| Backend | Java 21, Spring Boot 3.x, Spring Data JPA / Hibernate, Spring Security (JWT), Flyway, Maven |
| Database | PostgreSQL (Testcontainers in tests) |
| Frontend | Vue 3 (Composition API, `<script setup>`), JavaScript, Vue Router, Pinia, Tailwind CSS, Vite |
| Background removal | MediaPipe Image Segmenter (client side) |
| Printing | ESC/POS from the Spring Boot service (`escpos-coffee` or equivalent) |

All software above is free / open source.

## Repository layout

```
Cells-PhotoBooth/
  README.md
  ROADMAP.md      phases, milestones, checklists
  DESIGN.md       architecture, flows, data model, API
  HANDOFF.md      current status + how to continue in a new session/account
  compose.yaml    dev PostgreSQL (docker compose up -d)
  .github/        CI workflow (backend verify, frontend test + build)
  backend/        Spring Boot app
  frontend/       Vue 3 app (Vite, Router, Pinia, Tailwind)
```

## Quick start

```bash
# database (Docker Desktop; PostgreSQL 17 on localhost:5432, db/user/password photobooth)
docker compose up -d

# backend (uses the database above with no extra config)
cd backend && mvn spring-boot:run

# frontend (needs Node 20.19+; dev server on http://localhost:5173, /api proxied to :8080)
cd frontend && npm install && npm run dev

# frontend tests / production build
npm test
npm run build
```

Backend settings come from environment variables: `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `OPENAPI_ENABLED`. To change the dev database credentials or port, copy `.env.example` to `.env` (used by Compose) and set the same values for the backend.

Stop the database with `docker compose down` (data is kept in the `postgres-data` volume; add `-v` to wipe it).

Open `/booth` for the guest screen and `/admin` for the admin panel. See `DESIGN.md` for details.

## Git workflow

Every feature or milestone step is developed on its own branch (`feature/<short-name>`) and merged through a pull request. `HANDOFF.md` is updated and committed on every branch before work stops.

## Status

M0 in progress: backend scaffold merged; frontend scaffold (PR #2) and dev infra (Compose + CI) in review. See `ROADMAP.md` and `HANDOFF.md`.
