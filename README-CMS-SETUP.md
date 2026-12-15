# Portfolio CMS foundation — local development

This adds the first backend foundation to the existing React/Vite portfolio. The current public React site is preserved. The backend provides a single-admin login and draft/published portfolio content API. The `/edit` React dashboard and public API integration are the next implementation stage; this first stage does not yet replace the hardcoded public page.

## Requirements

- Node.js 22 or newer
- npm
- Docker Desktop (for local PostgreSQL)

## 1. Start PostgreSQL

From the repository root:

```powershell
docker compose -f docker-compose.dev.yml up -d
```

## 2. Configure the backend

```powershell
Copy-Item .\backend\.env.example .\backend\.env
```

Edit `backend/.env`. Set a unique `ADMIN_PASSWORD` with at least 12 characters and a random `JWT_SECRET` with at least 32 characters. Do not commit `.env`.

The example database URL matches the local Compose port `5433`.

## 3. Install and initialize the backend

```powershell
Set-Location .\backend
npm install
npx prisma generate
npx prisma migrate dev --name initial_cms
npm run prisma:seed
npm run start:dev
```

The API listens at `http://localhost:3001/api`.

## 4. Verify the API

Open a second PowerShell window from the repository root:

```powershell
# Public content (empty until entries are created)
Invoke-RestMethod http://localhost:3001/api/content/public

# Login and save the session cookie in a web session is best done from the dashboard.
```

For a quick browser-based API check, use the browser devtools or an API client. Login is `POST /api/auth/login` with JSON `{ "username": "...", "password": "..." }`; the server sets an HttpOnly session cookie. Authenticated content routes require that cookie.

## API routes

- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/content/public`
- `GET /api/content/admin?section=projects` (authenticated)
- `POST /api/content/admin` (authenticated)
- `PATCH /api/content/admin/:id` (authenticated; creates a revision snapshot)
- `POST /api/content/admin/:id/publish` (authenticated)
- `POST /api/content/admin/:id/unpublish` (authenticated)
- `GET /api/content/admin/:id/revisions` (authenticated)
- `DELETE /api/content/admin/:id` (authenticated)

Content sections: `profile`, `education`, `experience`, `leadership`, `projects`, `skills`, `research`, `certifications`, `achievements`, `social`.

## Stop local services

```powershell
docker compose -f docker-compose.dev.yml down
```

To delete the local database volume as well (destructive; deletes local CMS data):

```powershell
docker compose -f docker-compose.dev.yml down -v
```

## Security notes before public deployment

This is a local development foundation, not yet production-ready. Before exposing it publicly, add CSRF protection and strict Origin validation for cookie-authenticated mutations, configure HTTPS-only cookies, secrets management, backups, audit retention, and a production database. Do not expose PostgreSQL directly to the internet. Keep the admin API protected by the guard; never rely on hiding the `/edit` route in React as an access control.
