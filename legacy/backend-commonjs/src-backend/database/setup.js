// Applies schema.sql / seed.sql using the project's own mysql2 driver (no external `mysql` CLI needed).
// Requires a reachable MySQL 8 / MariaDB server. Connection comes from root `.env` (DB_*).
// Usage: node src/backend/database/setup.js schema|seed   (npm run db:schema / npm run db:seed)
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

(async () => {
  const mode = (process.argv[2] || 'schema').toLowerCase();
  const file = mode === 'seed' ? 'seed.sql' : 'schema.sql';

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    port: Number(process.env.DB_PORT || 3306),
    // NOTE: no `database` selected; schema.sql creates + USEs baig_tours_db, seed.sql USEs it.
    multipleStatements: true,
  });

  try {
    const sql = fs.readFileSync(path.join(__dirname, file), 'utf8');
    await connection.query(sql);
    console.log(`Applied ${file}`);
  } finally {
    await connection.end();
  }
})().catch((err) => {
  const detail = err.code || err.sqlMessage || err.message || (Array.isArray(err.errors) ? err.errors.map((e) => e.message).join('; ') : String(err));
  console.error(`Failed to apply ${process.argv[2] || 'schema'}: ${detail}`);
  process.exit(1);
});
