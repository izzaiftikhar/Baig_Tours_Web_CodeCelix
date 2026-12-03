# Baig Tours - Backend REST API

Production REST API for Baig Tours, built with Express.js (ES Modules), MySQL 8.0, and Node.js.

## Requirements
- Node.js >= 18.0.0
- MySQL >= 8.0

## Setup & Running

### 1. Install Dependencies
`ash
npm install
`

### 2. Environment Configuration
Copy .env.example to .env and fill in your database, JWT, and Cloudinary credentials:
`ash
cp .env.example .env
`

### 3. Database Migration & Seed
Import the schema and initial seed data:
`ash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
`

### 4. Start Server
Development mode:
`ash
npm run dev
`

Production mode:
`ash
npm start
`
Default API Base URL: http://localhost:5000/api/v1

---
Lead Backend Engineer: Seif El-Din Mohamed (CodeCelix)