# Integration and verification status

## Active architecture

The active app is the root Next.js 14 frontend plus the root ES-module Express API and `database/schema.sql`. The separate Vite frontend, CommonJS API, and `TourProject` prototype are archived under `legacy/` and excluded from the active TypeScript build.

## Changes in this integration pass

- Unified root package manifest for Next.js, React, TypeScript, Tailwind, Express, and MySQL dependencies.
- Added the missing shared admin HTTP client and browser session helpers expected by the admin service modules.
- Replaced conflicting shared types with explicit admin camelCase and public API snake_case contracts.
- Removed duplicate Next/Tailwind configuration files and narrowed TypeScript compilation to the active Next app.
- Added About, Destinations, Blog listing/detail, standalone Booking, Testimonials, and robots routes.
- Expanded navigation, metadata, Open Graph defaults, and sitemap coverage.
- Added a database-independent Express health endpoint smoke test.
- Added safe environment placeholders and expanded ignore rules.

## Verification

- TypeScript: `tsc --noEmit` passes in the provided working environment.
- ESLint: Next.js lint passes with zero warnings or errors.
- Express syntax: all active root backend JavaScript files were checked with `node --check` during the integration review.
- Health endpoint: previously returned HTTP 200 from the root Express app; a repeatable Node test is included at `tests/api/health.test.js`.
- Production Next build: could not be completed in the integration environment because the archive contained the Windows SWC binary while the build environment is Linux, and network access to download the Linux SWC package was unavailable. Run `npm install` on the target machine, then `npm run build`.
- MySQL-backed flows, SMTP delivery, Cloudinary upload, and full admin CRUD: not certified. They require configured external services and end-to-end testing.

## Known integration work before production

The admin UI contains a camelCase service model that does not yet match every root API controller's paths and snake_case response shape. Validate and reconcile package CRUD, notifications, upload route names, booking updates, customer records, dashboard data, and blog/settings form payloads against a real test database. Do not use demo/mock data as live business data.
