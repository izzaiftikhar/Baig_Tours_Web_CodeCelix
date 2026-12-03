import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import pool from '../src/config/db.js';

dotenv.config();

const name = process.env.ADMIN_NAME?.trim();
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;

if (!name || !email || !password) {
  console.error('Set ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD in .env before running this command.');
  process.exitCode = 1;
} else if (password.length < 12) {
  console.error('ADMIN_PASSWORD must be at least 12 characters long.');
  process.exitCode = 1;
} else {
  try {
    const passwordHash = await bcrypt.hash(password, 12);
    await pool.execute(
      `INSERT INTO admins (name, email, password_hash, role)
       VALUES (?, ?, ?, 'super_admin')
       ON DUPLICATE KEY UPDATE name = VALUES(name), password_hash = VALUES(password_hash), role = 'super_admin'`,
      [name, email, passwordHash],
    );
    console.log(`Administrator account created or updated for ${email}.`);
  } catch (error) {
    console.error('Could not create administrator:', error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}
