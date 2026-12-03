const ApiResponse = require('../utils/apiResponse');
const AppError = require('../utils/appError');
const pool = require('../config/db');
const toCamelCase = require('../utils/toCamelCase');

/* ---------- Gallery ---------- */
exports.getGallery = async (req, res, next) => {
  try {
    const { category } = req.query;
    const conditions = ['is_active = 1'];
    const params = [];
    if (category) { conditions.push('category = ?'); params.push(category); }

    const [rows] = await pool.query(
      `SELECT id, title, media_type, media_url, category
       FROM gallery_items
       WHERE ${conditions.join(' AND ')}
       ORDER BY created_at DESC, id DESC`,
      params
    );
    return ApiResponse.success(res, 200, 'Gallery retrieved successfully', toCamelCase(rows));
  } catch (error) { next(error); }
};

/* ---------- Settings ---------- */
exports.getSettings = async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT setting_key, setting_value FROM website_settings');
    const settings = {};
    for (const r of rows) settings[r.setting_key] = r.setting_value;

    // Normalized aliases the frontend reads (SiteSettings: phone/email/whatsapp/...).
    if (settings.phone_number && !settings.phone) settings.phone = settings.phone_number;
    if (settings.support_email && !settings.email) settings.email = settings.support_email;
    if (settings.whatsapp_number && !settings.whatsapp) settings.whatsapp = settings.whatsapp_number.replace(/\D/g, '');
    if (settings.instagram_url && !settings.instagram) settings.instagram = settings.instagram_url;
    if (settings.facebook_url && !settings.facebook) settings.facebook = settings.facebook_url;

    return ApiResponse.success(res, 200, 'Settings retrieved successfully', settings);
  } catch (error) { next(error); }
};

/* ---------- Reviews ---------- */
exports.getReviews = async (req, res, next) => {
  try {
    const { status, featured, tourId } = req.query;
    const conditions = [];
    const params = [];

    if (status === 'all') {
      // admin listing: no status filter
    } else if (status) { conditions.push('status = ?'); params.push(status); }
    else conditions.push("status = 'approved'"); // public default

    if (featured === 'true' || featured === '1') conditions.push('is_featured = 1');
    if (tourId) { conditions.push('tour_id = ?'); params.push(tourId); }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows] = await pool.query(
      `SELECT id, tour_id, customer_name, rating, review_text, is_featured, status, created_at
       FROM reviews ${where}
       ORDER BY created_at DESC, id DESC`,
      params
    );
    return ApiResponse.success(res, 200, 'Reviews retrieved successfully', toCamelCase(rows));
  } catch (error) { next(error); }
};

exports.createReview = async (req, res, next) => {
  try {
    const { tourId, customerName, rating, reviewText } = req.body || {};
    const r = Number(rating);

    if (!tourId) return next(new AppError('tourId is required', 400));
    if (!customerName || !String(customerName).trim()) return next(new AppError('customerName is required', 400));
    if (!Number.isInteger(r) || r < 1 || r > 5) return next(new AppError('rating must be an integer between 1 and 5', 400));
    if (!reviewText || !String(reviewText).trim()) return next(new AppError('reviewText is required', 400));

    const [tour] = await pool.query('SELECT id FROM tours WHERE id = ?', [tourId]);
    if (!tour.length) return next(new AppError('Tour not found', 404));

    const [result] = await pool.query(
      `INSERT INTO reviews (tour_id, customer_name, rating, review_text, status)
       VALUES (?, ?, ?, ?, 'pending')`,
      [tourId, String(customerName).trim(), r, String(reviewText).trim()]
    );
    return ApiResponse.success(res, 201, 'Review submitted; it will appear once an admin approves it', { id: result.insertId });
  } catch (error) { next(error); }
};

exports.updateReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, isFeatured } = req.body || {};

    const fields = [];
    const params = [];
    if (status !== undefined) {
      if (!['pending', 'approved', 'rejected'].includes(status)) return next(new AppError('Invalid status', 400));
      fields.push('status = ?'); params.push(status);
    }
    if (isFeatured !== undefined) { fields.push('is_featured = ?'); params.push(isFeatured ? 1 : 0); }
    if (!fields.length) return next(new AppError('No fields provided for update', 400));

    params.push(id);
    const [result] = await pool.query(`UPDATE reviews SET ${fields.join(', ')} WHERE id = ?`, params);
    if (result.affectedRows === 0) return next(new AppError('Review not found', 404));
    return ApiResponse.success(res, 200, 'Review updated successfully');
  } catch (error) { next(error); }
};

/* ---------- Inquiries ---------- */
exports.createInquiry = async (req, res, next) => {
  try {
    const { name, email, phone, subject, message } = req.body || {};
    if (!name || !String(name).trim()) return next(new AppError('name is required', 400));
    if (!email || !String(email).trim()) return next(new AppError('email is required', 400));
    if (!message || !String(message).trim()) return next(new AppError('message is required', 400));

    const [result] = await pool.query(
      'INSERT INTO inquiries (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)',
      [String(name).trim(), String(email).trim(), phone || null, subject || null, String(message).trim()]
    );
    return ApiResponse.success(res, 201, 'Inquiry received', { id: result.insertId });
  } catch (error) { next(error); }
};

exports.getInquiries = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, email, phone, subject, message, status, created_at FROM inquiries ORDER BY created_at DESC, id DESC'
    );
    return ApiResponse.success(res, 200, 'Inquiries retrieved successfully', toCamelCase(rows));
  } catch (error) { next(error); }
};
