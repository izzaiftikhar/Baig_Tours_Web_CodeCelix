# Baig Tours — Full-stack booking platform

Baig Tours is a travel booking and administration platform. The integrated application uses one Next.js frontend and one Express API, backed by MySQL.

## Technology

- **Frontend:** Next.js 14, React 18, TypeScript, Tailwind CSS
- **Backend:** Node.js 18+, Express 4 (ES modules)
- **Database:** MySQL 8 / compatible MariaDB, using `mysql2`
- **Optional services:** Cloudinary for media uploads; SMTP for booking emails

The original Vite frontend, CommonJS backend, and separate `TourProject` prototype have been retained under `legacy/` for reference. They are not part of the active application or build.

## Project layout

```text
src/app/                 Next.js App Router pages (public + admin)
src/components/          Shared React components and admin UI
src/lib/                 Frontend API client, types, services and demo data
src/app.js               Express application
src/controllers/         Express controllers
src/routes/              Express route definitions
src/config/              MySQL and Cloudinary configuration
database/                MySQL schema and seed data
docs/                    API contract and project documentation
tests/api/               API smoke tests
legacy/                  Preserved alternative teammate implementations
```

## Requirements

- Node.js 18 or newer (Node.js 20 LTS recommended)
- npm
- MySQL 8.0 or compatible MariaDB
- Cloudinary account only if image/video uploads are required
- SMTP account only if transactional email is required

## Setup (PowerShell)

1. Install dependencies from the project root:

   ```powershell
   npm install
   ```

   This creates a fresh `package-lock.json` for your operating system and Node/npm version.

2. Create the environment file:

   ```powershell
   Copy-Item .env.example .env
   ```

3. Edit `.env` and set the MySQL database name, username, password, a long random `JWT_SECRET`, and any optional Cloudinary/SMTP credentials. Never commit `.env`.

4. Create the database and tables using MySQL Workbench, or run the following from a terminal where the MySQL client is on PATH:

   ```powershell
   mysql -u root -p < database/schema.sql
   mysql -u root -p baig_tours_db < database/seed.sql
   ```

5. Create your own administrator account after the database is ready. Set `ADMIN_NAME`, `ADMIN_EMAIL`, and a unique `ADMIN_PASSWORD` (at least 12 characters) in `.env`, then run:

   ```powershell
   npm run admin:create
   ```

6. Start the frontend and API together:

   ```powershell
   npm run dev
   ```

   - Frontend: `http://localhost:3000`
   - API health: `http://localhost:5000/api/v1/health`

   To run them separately, use `npm run dev:web` and `npm run dev:api` in two terminals.

## Verification commands

```powershell
npm run typecheck
npm run test:api
npm run build
```

The API health test does not require MySQL. Database-backed routes do require a configured and running database. The production build requires the platform-specific Next.js compiler package to be installed; `npm install` downloads the correct package for your operating system.

## Environment variables

See `.env.example`. The key groups are:

- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- `JWT_SECRET`, `JWT_EXPIRES_IN`
- `CLIENT_URL`, `PORT`, `NODE_ENV`
- `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_USE_MOCK`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_FROM`, `ADMIN_NOTIFICATION_EMAIL`

Set `NEXT_PUBLIC_USE_MOCK=false` when using the real API. For local UI preview only, set it to `true`; the demo login is `admin@baigtours.com` / `Admin@12345`. Demo data is invented and must never be used as real booking/customer information or deployed as live business data. The SQL seed file intentionally inserts no fake tours, reviews, bookings, contact details, or default admin credentials.

## Deployment notes

Deploy the Next.js frontend and Express API as separate services (or as separate processes on a platform that supports both). Configure the same production MySQL database for the API, set `CLIENT_URL` to the deployed frontend origin, and set `NEXT_PUBLIC_API_URL` to the deployed API base URL ending in `/api/v1`. Add Cloudinary and SMTP credentials only when those integrations are enabled. Use a unique strong JWT secret and rotate any credentials that may have been present in an earlier shared archive.

## Current implementation boundaries

The public tour catalogue, tour detail, guest booking request, contact inquiry, reviews, gallery, settings, and admin management UI are present. Admin screens originated in more than one teammate implementation; their request/response contracts are not yet fully aligned with every root Express endpoint. In particular, package CRUD, admin notifications, media upload naming, and some booking/customer dashboard fields require an end-to-end database-backed acceptance test before production use. The source is preserved rather than hiding these integration gaps behind fabricated success responses.
