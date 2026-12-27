# AzLingo — Azerbaijani Speech AI Platform

Marketing website + API for **AzLingo** (azlingo.ai) — an Azerbaijani speech AI
platform (STT, TTS, VoiceGuard, on-premise). Rebuilt from the original static
HTML copy into a proper full-stack project.

```
azlingo-static-site/
├── frontend/          Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · TypeScript
│   ├── public/        Images, fonts, favicon, logo, OG image
│   └── src/
│       ├── app/               Routing: [locale]/page.tsx + placeholder routes
│       ├── components/
│       │   ├── layout/        Header, Footer, LocaleSwitcher
│       │   ├── sections/      Hero, Customers, Features, Platform,
│       │   │                  HowItWorks, Telegram, Plans, CtaSections
│       │   └── ui/            PagePlaceholder
│       ├── i18n/              az / en / ru dictionaries + config
│       └── middleware.ts      Locale detection & / → /az redirect
│
├── backend/           Node.js + Express + PostgreSQL
│   ├── docker-compose.yml     Postgres 16 (port 5434)
│   ├── migrations/            SQL migrations (001_init.sql)
│   ├── scripts/migrate.js     Migration runner
│   └── src/
│       ├── config/db.js       pg pool
│       ├── controllers/api.js Contact / demo / newsletter / health
│       ├── middleware/        validation (zod), rate limits, errors
│       ├── routes/api.js      /api/* routes
│       ├── app.js             Express app factory
│       └── server.js          Entry point
│
└── README.md
```

## Quick start

### 1. Frontend

```bash
cd frontend
npm install
npm run dev            # http://localhost:3000  (redirects to /az)
```

Production build:

```bash
npm run build && npm start
```

### 2. Backend + PostgreSQL

```bash
cd backend
cp .env.example .env
docker compose up -d          # Postgres 16 on port 5434
npm install
npm run migrate               # apply SQL migrations
npm run dev                   # API on http://localhost:4000
```

Health check: `GET http://localhost:4000/api/health`

## API

| Method | Endpoint          | Description                        |
| ------ | ----------------- | ---------------------------------- |
| GET    | `/api/health`     | Liveness + DB reachability         |
| POST   | `/api/contact`    | Contact form submission            |
| GET    | `/api/contact`    | List contact messages              |
| POST   | `/api/demo`       | Demo / talk-to-sales lead          |
| GET    | `/api/demo`       | List demo leads                    |
| POST   | `/api/newsletter` | Newsletter subscription            |

Example:

```bash
curl -X POST http://localhost:4000/api/contact \
  -H "Content-Type: application/json" \
  -d '{"name":"Adil","email":"adil@example.az","message":"Salam, demo istəyirəm.","locale":"az"}'
```

All POST endpoints validate with **zod** and are rate-limited
(10 requests / 15 min per IP for forms).

## Speech engine connection

The voice demo sends text to the website backend at `POST /api/speech/tts`.
The Express backend then calls the private AzLingo FastAPI engine at `/tts`.
The browser never receives the engine API key. Speech demo requests are limited
to 12 per IP per 15 minutes, and demo text is limited to 500 characters.

Set these values in `backend/.env`:

```dotenv
AZLINGO_ENGINE_URL=http://127.0.0.1:5001
AZLINGO_ENGINE_API_KEY=your-engine-api-key
```

Set the Express API address in `frontend/.env.local` (copy the example file):

```dotenv
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
```

For production, set it to the public HTTPS address of the Express API and set
`CORS_ORIGINS` in `backend/.env` to the website's exact origin.

For a remote deployment, set `AZLINGO_ENGINE_URL` to a private network address
that only the backend can reach. Do not expose the engine admin secret or put
either secret in a `NEXT_PUBLIC_*` variable. The demo requires an active engine
API key in `AZLINGO_ENGINE_API_KEY`; keep `API_KEY_REQUIRED=true` on the engine.
Issue a limited API key through the engine's admin API before enabling the demo.

## Private transcript review

Open `/az/review` (or `/en/review`) on the website. The backend uses a signed,
eight-hour, HTTP-only reviewer session and forwards authenticated requests to
the engine with `ADMIN_API_SECRET`. Reviewers can listen to a pending clip,
edit its transcript and approve it, approve unchanged, or reject it. Decisions
are also recorded in the website database audit log. The admin sees each
volunteer's assigned, opened, fully listened, verified, edited, and rejected
counts. Opening a clip claims it for one reviewer; playback reaching the end
counts as listened.

Configure `ADMIN_API_SECRET`, `REVIEWER_USERNAME`, `REVIEWER_PASSWORD`, and a
random `REVIEW_SESSION_SECRET` of at least 32 characters in `backend/.env`.
Use the same admin secret in the engine's environment. Keep the reviewer
credentials and both secrets private; use HTTPS in production. The
environment-configured account is the admin. The admin can create separate
volunteer accounts in the review page; each account gets a one-time temporary
password to share with that volunteer.

The initial page reads the engine's existing YouTube transcript review queue.
The Kaggle female-voice dataset is not imported into that queue yet, so it will
not appear on this page until a dataset import step is added.

## Internationalization

Three locales, URL-prefixed: `/az` (default), `/en`, `/ru`.

- Dictionaries: `frontend/src/i18n/messages/{az,en,ru}.json`
- Locale detection: cookie → `Accept-Language` header → `az`
- `hreflang` alternates + canonical are generated per page

## Re-branding to the AzLingo logo colors (next stage)

All brand colors are centralized as CSS variables in
`frontend/src/app/globals.css` (`@theme` block):

```css
--color-brand-primary: #0fa36d;       /* ← swap to navy, e.g. #1B2A5C */
--color-brand-primary-dark: #032e1e;
--color-brand-accent: #20c997;
--color-brand-surface: #e8f6f0;
```

Changing these tokens re-colors buttons, links, accents and highlights across
the whole site — no component edits required. The logo itself lives at
`frontend/public/logo-azlingo.png`.

## Database schema

| Table               | Purpose                              |
| ------------------- | ------------------------------------ |
| `contact_messages`  | Contact form submissions             |
| `demo_requests`     | Demo / sales leads (Free/Pro/… plan) |
| `newsletter_subs`   | Newsletter subscribers               |
| `audit_log`         | Lightweight activity log             |
| `migrations`        | Migration bookkeeping                |

Migrations are plain SQL in `backend/migrations/`, applied transactionally by
`npm run migrate` (`npm run migrate:status` to inspect).

## Original content

The site content (Azerbaijani) was extracted from the previous static HTML copy
of azlingo.ai and is now maintained in the i18n dictionaries — the HTML files
have been removed.
