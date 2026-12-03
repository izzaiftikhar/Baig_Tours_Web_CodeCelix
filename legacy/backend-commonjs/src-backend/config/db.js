const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

// TLS/SSL: set DB_SSL=true for hosted MySQL/MariaDB that requires it.
// DB_SSL_REJECT_UNAUTHORIZED=false allows self-signed certs (not recommended for production).
const ssl = process.env.DB_SSL === 'true'
  ? { rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false' }
  : undefined;

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'baig_tours_db',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  ...(ssl ? { ssl } : {})
});

if (process.env.NODE_ENV !== 'test') {
  pool.getConnection()
    .then((conn) => {
      console.log('Database connected successfully.');
      conn.release();
    })
    .catch((err) => {
      console.error('Database connection failed:', err.message);
    });
}

module.exports = pool;
