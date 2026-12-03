import ApiResponse from '../utils/apiResponse.js';
import pool from '../config/db.js';
import AppError from '../utils/appError.js';

export const createInquiry = async (req, res, next) => {
  try {
    const { name, email, phone, subject, message } = req.body || {};

    if (!name || !email || !message) {
      return next(new AppError('Name, email, and message are required', 400));
    }

    const [result] = await pool.query(
      `INSERT INTO inquiries (name, email, phone, subject, message, status)
       VALUES (?, ?, ?, ?, ?, 'unread')`,
      [name, email, phone || null, subject || null, message]
    );

    const [inquiries] = await pool.query(
      'SELECT * FROM inquiries WHERE id = ?',
      [result.insertId]
    );

    return ApiResponse.success(res, 201, 'Inquiry submitted successfully', inquiries[0]);
  } catch (error) {
    next(error);
  }
};

export const listInquiryFilter = async (req, res, next) => {
  try {
    const { status } = req.query;
    const validStatuses = ['unread', 'read', 'responded'];

    if (status && status !== 'all' && !validStatuses.includes(status)) {
      return next(new AppError('Invalid status input. Must be unread, read, or responded.', 400));
    }

    let query = 'SELECT * FROM inquiries';
    const params = [];

    if (status && status !== 'all') {
      query += ' WHERE status = ?';
      params.push(status);
    }

    query += ' ORDER BY created_at DESC';

    const [inquiries] = await pool.query(query, params);
    return ApiResponse.success(res, 200, 'Inquiries fetched successfully', inquiries);
  } catch (error) {
    next(error);
  }
};
