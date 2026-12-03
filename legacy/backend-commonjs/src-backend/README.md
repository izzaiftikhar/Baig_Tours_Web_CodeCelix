# Baig Tours backend

Express 4 + MySQL 8 (mysql2) + JWT + Cloudinary REST API, mounted under `/api/v1`. **Same single project as the Next.js frontend** (`src/app`, `src/components`, `src/lib`): one root `package.json`, one `npm install`, one shared root `.env`, CommonJS here / TypeScript in the app. The frontend calls it via `NEXT_PUBLIC_API_URL`.

## Response contract
Unified envelope `{ success, statusCode, message, data, pagination? }` / `{ success:false, statusCode, message, errors? }`. **JSON keys are camelCase**; DB columns are snake_case and are mapped (`src/utils/toCamelCase.js`, `src/utils/mappers.js`). `preferredDate` (request, spec/frontend) maps to `bookings.travel_date`; bookings emit both `travelDate` (spec) and `preferredDate` (frontend). JSON columns (`highlights`, `included`, `excluded`, `faqs`, `gallery_images`, `activities`) are returned as arrays. `partially_paid` payment status supported. `GET /api/v1/health` needs no DB.

## Run (single project)
```bash
npm install                    # once, repo root
cp .env.example .env           # DB_*, JWT_SECRET, CLOUDINARY_*, CLIENT_URL, PORT, NEXT_PUBLIC_*
# MySQL 8 / MariaDB running:
npm run db:schema              # node src/backend/database/setup.js schema  (creates baig_tours_db + 10 tables; uses mysql2, no mysql CLI)
npm run db:seed                # node src/backend/database/setup.js seed
npm run backend                # node src/backend/server.js   (or npm run backend:dev -> nodemon), PORT default 5000
# in another terminal:
npm run dev                    # Next.js; set NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1 in .env
```
`src/backend/database/schema.sql` + `src/backend/database/seed.sql` are the authoritative schema + seed. `dotenv` reads `.env` at repo root. Seed admin `admin@baigtours.com` / `admin123` (bcrypt). Admin routes require `Authorization: Bearer <jwt>` from `POST /auth/login`. CORS `CLIENT_URL`, helmet, 100 req/15 min rate limit, multer 50MB + jpeg/png/webp/jpg/mp4 for `/media/upload`. `GET /api/v1/health`.

## Endpoints (`/api/v1`)
**Auth:** `POST /auth/login`, `GET /auth/me`*, `POST /auth/change-password`*
**Tours:** `GET /tours`, `GET /tours/:slug`, `POST /tours`*, `PUT /tours/:id`*, `DELETE /tours/:id`* (soft delete `is_active=0`). `GET /tours` filters `page,limit,destination,category,minPrice,maxPrice,duration,tourType,departureDate,search,featured,upcoming,sort(price_asc|price_desc|popular|latest|date)`.
**Destinations/categories:** `GET /destinations`, `POST /destinations`*, `PUT /destinations/:id`*, `DELETE /destinations/:id`*, `GET /categories`, `GET /destinations/categories`. `GET /destinations?country=&popular=`.
**Media:** `POST /media/upload`* (field `file` -> Cloudinary secure URL).
**Bookings:** `POST /bookings` (public guest; computes `totalAmount` = `(discountPrice??price)*(adults + 0.5*children)`, `bookingCode`, checks seats, decrements `available_seats`, `bookingStatus=pending`,`paymentStatus=unpaid`), `GET /bookings`* (`status,travelDate,search,page,limit`), `GET /bookings/:id`*, `PATCH /bookings/:id/status`* (`bookingStatus` pending|confirmed|cancelled|completed / `paymentStatus` unpaid|partially_paid|paid).
**Reviews:** `POST /reviews` (public -> `pending`), `GET /reviews` (`featured=true`; `status=all`*; `status=...`*; `tourId`; default approved), `PATCH /reviews/:id/status`* (`status`,`isFeatured`).
**Inquiries:** `POST /inquiries` (public), `GET /inquiries`* (`status`), `PATCH /inquiries/:id/status`*.
**Gallery:** `GET /gallery`, `POST /gallery`*, `DELETE /gallery/:id`*. `?category=`.
**Settings:** `GET /settings`, `PUT /admin/settings`*.
**Admin:** `GET /admin/dashboard-stats`* (alias `/admin/dashboardstats`) -> `totalPackages,totalBookings,pendingCount,totalRevenue,monthlyTrends`.

`*` = admin JWT. **Not implemented:** `GET /bookings/export/excel`, `GET /bookings/:id/voucher`, `GET /customers`.

## Layout
`server.js` · `app.js` · `config/{db,cloudinary}.js` · `routes/*` · `controllers/*` · `middlewares/{authMiddleware,optionalAuth,errorHandler,uploadMiddleware}.js` · `utils/{apiResponse,appError,toCamelCase,mappers}.js` · `database/`.
