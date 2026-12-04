require('dotenv').config();
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

(async () => {
  const name = (process.env.ADMIN_NAME || '').trim();
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  if (!name || !email || password.length < 8) {
    console.error('Need a name, an email and a password of at least 8 characters.');
    process.exit(1);
  }
  const db = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });
  try {
    const hash = await bcrypt.hash(password, 10);
    await db.query(
      'INSERT INTO admins (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name, email, hash, 'super_admin']
    );
    console.log('Admin created for ' + email);
  } catch (e) {
    console.error(e.code === 'ER_DUP_ENTRY' ? 'An admin with that email already exists.' : 'Failed: ' + e.message);
    process.exitCode = 1;
  } finally {
    await db.end();
  }
})();
