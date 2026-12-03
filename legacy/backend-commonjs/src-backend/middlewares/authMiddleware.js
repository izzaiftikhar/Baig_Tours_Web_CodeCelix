const jwt = require('jsonwebtoken');
const AppError = require('../utils/appError');
const pool = require('../config/db');

const verifyToken = async (req, res, next) => {
  try {
    let token;
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }

    if (!token || token.trim() === '') {
      return next(new AppError('Access denied. No token provided.', 401));
    }

    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32 || /^replace_with/i.test(process.env.JWT_SECRET)) {
      return next(new AppError('JWT_SECRET is not configured securely.', 500));
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const [rows] = await pool.query(
      'SELECT id, name, email, role FROM admins WHERE id = ?',
      [decoded.id]
    );

    if (!rows || rows.length === 0) {
      return next(new AppError('The administrator belonging to this token no longer exists.', 401));
    }

    req.admin = rows[0];
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(new AppError('Your session has expired. Please log in again.', 401));
    }
    if (error.name === 'JsonWebTokenError') {
      return next(new AppError('Invalid authentication token.', 401));
    }
    next(error);
  }
};

module.exports = verifyToken;
