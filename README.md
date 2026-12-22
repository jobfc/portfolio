# Job F C — Interactive Engineering Portfolio & Lab

A production-quality personal engineering portfolio built with **React 19**, **TypeScript**, **Vite**, **Tailwind CSS v4**, **Framer Motion**, and a lightweight **Node.js/TypeScript backend API**.

## Architecture

- **Frontend (`src/`)**: Minimal dark-monochrome UI (`#050505`) with interactive stepped geometric hero, filterable project registry, reusable architecture detail pages, interactive playground, engineering lab notebook, homelab overview, resume (web + printable PDF), moderated guestbook, contact form, admin console, and CLI terminal modal (press `` ` ``).
- **Backend API (`server/index.ts`)**: Zero-dependency Node.js HTTP server providing:
  - `GET /api/health` — readiness & liveness probe
  - `GET /api/stats` — live GitHub REST API summary (when configured), deployment health checks, process uptime, and visitor counter
  - `GET /api/guestbook` & `POST /api/guestbook` — moderated public guestbook with honeypot spam trap and rate limiting
  - `POST /api/contact` — validated contact submission storage
  - `POST /api/admin/login` & `/api/admin/guestbook/*` — timing-safe token auth and moderation endpoints
  - Static SPA hosting of `dist/` in single-container deployments

## Local Development

```bash
npm install
cp .env.example .env

# Run frontend (http://localhost:5173)
npm run dev

# In a second terminal, run backend API (http://localhost:8787)
npm run dev:server
```

## Verification

```bash
npm run typecheck
npm test
npm run build
npm run build:server
```

## Deployment Options

1. **Docker / Raspberry Pi 5 (with Cloudflare Tunnel)**
   ```bash
   cp .env.example .env
   docker compose up -d --build
   ```
   Binds to `127.0.0.1:8787` so it can sit cleanly behind an outbound-only Cloudflare Tunnel without opening inbound router ports.

2. **Google Cloud Run + Terraform**
   See `terraform/main.tf` and `Dockerfile`. Build and push a SHA-tagged container image to Artifact Registry, then apply with `terraform apply -var="project_id=..." -var="image_url=..."`.

## Updating Personal Information

Replace clearly marked placeholders in:
- `src/data/profile.ts` (email, GitHub URL, LinkedIn URL, education, experience, research)
- `src/data/projects.ts` (add verified `githubUrl` and `liveUrl` fields when ready)
- `public/robots.txt` & `public/sitemap.xml` (set your production domain)
