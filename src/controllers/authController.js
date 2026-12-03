
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import ApiResponse from '../utils/apiResponse.js';
import AppError from '../utils/appError.js';
import pool from '../config/db.js';

const generateToken = (admin) => {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32 || /^replace_with/i.test(process.env.JWT_SECRET)) {
    throw new AppError('JWT_SECRET must be configured with at least 32 characters before authentication can be used.', 500);
  }
  return jwt.sign(
    {
      id: admin.id,
      email: admin.email,
      role: admin.role
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '24h'
    }
  );
};

// ADMIN LOGIN
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return next(
        new AppError('Please provide both email and password', 400)
      );
    }

    const cleanEmail = String(email).trim().toLowerCase();

    const [rows] = await pool.query(
      `SELECT id, name, email, password_hash, role
       FROM admins
       WHERE email = ?`,
      [cleanEmail]
    );

    if (!rows || rows.length === 0) {
      return next(new AppError('Invalid email or password', 401));
    }

    const admin = rows[0];

    const isPasswordMatch = await bcrypt.compare(
      password,
      admin.password_hash
    );

    if (!isPasswordMatch) {
      return next(new AppError('Invalid email or password', 401));
    }

    const token = generateToken(admin);

    return ApiResponse.success(res, 200, 'Login successful', {
      token,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role
      }
    });
  } catch (error) {
    next(error);
  }
};

// GET ADMIN PROFILE
const getMe = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, name, email, role, created_at
       FROM admins
       WHERE id = ?`,
      [req.admin.id]
    );

    if (!rows || rows.length === 0) {
      return next(new AppError('Admin account not found', 404));
    }

    return ApiResponse.success(
      res,
      200,
      'Admin profile retrieved',
      { admin: rows[0] }
    );
  } catch (error) {
    next(error);
  }
};

// CHANGE ADMIN PASSWORD
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body || {};

    if (!currentPassword || !newPassword) {
      return next(
        new AppError(
          'Current password and new password are required',
          400
        )
      );
    }

    if (String(newPassword).length < 6) {
      return next(
        new AppError(
          'New password must be at least 6 characters long',
          400
        )
      );
    }

    const [rows] = await pool.query(
      'SELECT password_hash FROM admins WHERE id = ?',
      [req.admin.id]
    );

    if (!rows || rows.length === 0) {
      return next(new AppError('Admin not found', 404));
    }

    const isMatch = await bcrypt.compare(
      currentPassword,
      rows[0].password_hash
    );

    if (!isMatch) {
      return next(
        new AppError('Incorrect current password', 400)
      );
    }

    const newHash = await bcrypt.hash(newPassword, 10);

    await pool.query(
      'UPDATE admins SET password_hash = ? WHERE id = ?',
      [newHash, req.admin.id]
    );

    return ApiResponse.success(
      res,
      200,
      'Password changed successfully'
    );
  } catch (error) {
    next(error);
  }
};

const authController = {
  login,
  getMe,
  changePassword
};

export default authController;
