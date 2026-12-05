# Baig Tours — Travel & Tourism Platform

Baig Tours is a full-stack travel and tourism platform designed to help users explore destinations, browse tour packages, and submit booking inquiries. It also includes an administrative interface for managing website content and travel-related operations.

## Features

- Destination and tour browsing
- Detailed tour information
- Online booking inquiries
- Contact and inquiry management
- Testimonials and travel gallery
- Administrative dashboard

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js 14, React 18, TypeScript |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MySQL |
| Database Driver | mysql2 |
| Media Management | Cloudinary |
| Email | Nodemailer / SMTP |
| Authentication | JWT |

## Deployment

- **Frontend Hosting:** Vercel
- **Live Website:** https://baig-tours-web-code-celix.vercel.app
- **Backend:** Express.js API, configured as a separate service
- **Database:** MySQL

The frontend is deployed on Vercel. The Express API and MySQL database require separate production hosting and configuration.

## Local Setup

**Requirements:** Node.js 18+, npm, and MySQL 8 or compatible MariaDB.

Clone the repository and install dependencies:

```bash
git clone https://github.com/izzaiftikhar/Baig_Tours_Web_CodeCelix.git
cd Baig_Tours_Web_CodeCelix
npm install
```

Create your environment file:

```powershell
Copy-Item .env.example .env
```

Configure your database credentials and required environment variables in `.env`.

Set up the database:

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p baig_tours_db < database/seed.sql
```

Start the application:

```bash
npm run dev
```

- Frontend: `http://localhost:3000`
- API: `http://localhost:5000/api/v1`

## Available Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the application |
| `npm run dev:web` | Start the frontend |
| `npm run dev:api` | Start the backend |
| `npm run typecheck` | Run TypeScript checks |
| `npm run test:api` | Run API smoke tests |
| `npm run build` | Build the frontend |

## Project Links

- **Live Website:** https://baig-tours-web-code-celix.vercel.app
- **GitHub Repository:** https://github.com/izzaiftikhar/Baig_Tours_Web_CodeCelix
- **Developer:** [Izza Iftikhar](https://github.com/izzaiftikhar)