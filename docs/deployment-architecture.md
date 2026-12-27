# AzLingo Web Platform Deployment & Architecture (`azlingo-static-site`)

> **Scope:** Production deployment, security, Nginx routing, and CI/CD guide for **`azlingo-static-site`** (`frontend` + `backend` + `PostgreSQL`) and its connection to **`az-linguistic-engine`**.

---

## 1. Architecture Overview

`azlingo-static-site` is the public web presence and private **Volunteer / Super Admin Review Platform** (`/az/review`). It works together with **`az-linguistic-engine`** in a clean **Polyrepo** setup:

```text
Volunteers & Clients (HTTPS :443)
   │
   ▼
Nginx (Reverse Proxy + Let's Encrypt SSL)
   ├── /          ──▶ Next.js Frontend (127.0.0.1:3001)
   └── /api/*     ──▶ Express Backend  (127.0.0.1:4000)
                         │
                         ├──▶ PostgreSQL (accounts, locks, activity logs)
                         └──▶ az-linguistic-engine (127.0.0.1:5001) [X-Admin-Secret]
```

- **Why Polyrepo (not Turborepo/Nx):** `azlingo-static-site` is TypeScript/Node.js while `az-linguistic-engine` is Python 3.12 ML/FastAPI. Keeping two repos avoids cross-language build tooling overhead.
- **Why no Kubernetes / Kafka / Redis yet:** For 1 VPS (`ssh myserver`) and 5–50 volunteers, Docker Compose + Nginx + PostgreSQL handles 4s queue polling (batched via `UNNEST` into 1 SQL query per poll), 5-minute clip lease locks, and team analytics with minimal RAM.

---

## 2. How Both Projects Connect

`azlingo-static-site` does **not** store `.wav` files directly. Every audio stream, transcript edit, `.zip` upload, and verified `.zip` export is proxied by `backend/src/controllers/review.js` and `reviewAdmin.js` to `az-linguistic-engine`:

| Feature | Website Route (`:4000`) | Engine Endpoint (`:5001`) |
|---|---|---|
| Pending queue (`limit=300`, true `total`) | `GET /api/review/queue` | `GET /youtube/transcripts/pending` |
| Flagged / History / 7d Bin | `GET /api/review/history` | `GET /youtube/transcripts/reviewed` |
| Stream audio clip | `GET /api/review/audio` | `GET /youtube/transcripts/audio` |
| Approve / Edit / Reject / Flag / Restore / Purge | `POST /api/review/{action}` | `POST /youtube/transcripts/{action}` |
| Super Admin `.zip` upload | `POST /api/review/admin/upload-dataset` | `POST /youtube/transcripts/stage-zip` |
| Super Admin verified `.zip` export | `GET /api/review/admin/export-verified` | `GET /youtube/transcripts/export-verified-zip` |

---

## 3. Production Environment Configuration

### `backend/.env`
- `NODE_ENV=production`
- `PORT=4000`
- `DATABASE_URL=postgres://...`
- `CORS_ORIGIN=https://yourdomain.com`
- `AZLINGO_ENGINE_URL=http://127.0.0.1:5001`
- `ADMIN_API_SECRET=<must match az-linguistic-engine/.env>`
- `REVIEW_SESSION_SECRET=<32+ random characters>`
- `REVIEWER_USERNAME=superadmin` *(ensure only ONE `REVIEWER_USERNAME` entry exists)*
- `REVIEWER_PASSWORD=<strong password>`

### `frontend/.env.local` *(must be set BEFORE `npm run build`)*
- `NEXT_PUBLIC_API_BASE_URL=https://yourdomain.com`

---

## 4. Nginx + SSL Configuration (`/etc/nginx/sites-available/azlingo`)

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    client_max_body_size 2G;

    location /api/ {
        proxy_pass http://127.0.0.1:4000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 600s;
        proxy_send_timeout 600s;
    }

    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable HTTPS with Let's Encrypt:
```bash
sudo certbot --nginx -d yourdomain.com
```

---

## 5. Security & Performance Built In

- **Authentication & Sessions:** `HttpOnly`, `SameSite=Lax`, `Secure` (in production HTTPS) HMAC-SHA256 cookies (`reviewerAuth.js`), `scrypt` salted password hashes for volunteers, and `timingSafeEqual` checks.
- **Rate Limiting (`rateLimit.js`):** `apiLimiter` (`2000 / 15m`), `reviewActionLimiter` (`600 / 15m`), `reviewLoginLimiter` (`5 / 15m`).
- **Database Efficiency:** `pendingReview` upserts all 300 queued clips in **1 batch `UNNEST` query** instead of 300 sequential queries.
- **Lock Hygiene:** `claimReviewTask` auto-releases any previous pending lock held by the same user; `logoutReviewer` and `pagehide` (`sendBeacon` → `/api/review/release`) unlock immediately on exit.

---

## 6. CI/CD Deployment (GitHub Actions → `ssh myserver`)

On `git push` to `main`, run tests and `npm run build` on GitHub's runner, then deploy to `myserver`:

```yaml
name: Deploy AzLingo Web
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
      - run: cd backend && npm ci && node --check src/server.js
      - run: cd frontend && npm ci && npm run build
      - name: Deploy over SSH
        uses: appleboy/ssh-action@v1.2.0
        with:
          host: ${{ secrets.SERVER_HOST }}
          username: ${{ secrets.SERVER_USER }}
          key: ${{ secrets.SERVER_SSH_KEY }}
          script: |
            cd ~/azlingo-static-site
            git pull --ff-only
            cd backend && npm ci --omit=dev && npm run migrate
            cd ../frontend && npm ci && npm run build
            pm2 restart azlingo-backend azlingo-frontend
```

> **Note:** If `myserver` has only **1 GB RAM**, build the Next.js app in GitHub Actions (or via Docker image push) rather than running `npm run build` on the VPS.
