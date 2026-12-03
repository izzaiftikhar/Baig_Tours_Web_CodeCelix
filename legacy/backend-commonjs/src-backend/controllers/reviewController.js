const ApiResponse = require('../utils/apiResponse');
const AppError = require('../utils/appError');
const pool = require('../config/db');
const toCamelCase = require('../utils/toCamelCase');

const REVIEW_STATUSES = ['pending', 'approved', 'rejected'];

const mapReview = (row) => {
  if (!row) return row;
  const r = toCamelCase(row);
  if (r.isFeatured !== undefined) r.isFeatured = Boolean(r.isFeatured);
  return r;
};

async function fetchReview(id) {
  const [rows] = await pool.query('SELECT * FROM reviews WHERE id = ?', [id]);
  return rows && rows.length ? mapReview(rows[0]) : null;
}

/* ---------- POST /reviews (public -> pending) ---------- */
exports.createReview = async (req, res, next) => {
  try {
    const { tourId, customerName, rating, reviewText } = req.body || {};

    const errors = [];
    const ratingNum = Number(rating);
    if (!tourId || isNaN(Number(tourId))) errors.push({ field: 'tour_id', message: 'A valid tourId is required' });
    if (!customerName || !String(customerName).trim()) errors.push({ field: 'customer_name', message: 'customerName is required' });
    if (!Number.isInteger(ratingNum) || ratingNum < 1 || ratingNum > 5) errors.push({ field: 'rating', message: 'rating must be a whole number between 1 and 5' });
    if (!reviewText || !String(reviewText).trim()) errors.push({ field: 'review_text', message: 'reviewText is required' });

    if (errors.length) return ApiResponse.error(res, 400, 'Validation Error', errors);

    // tour must exist (FK)
    const [tours] = await pool.query('SELECT id FROM tours WHERE id = ? AND is_active = 1', [Number(tourId)]);
    if (!tours || tours.length === 0) throw new AppError('Tour package not found', 404);

    const [result] = await pool.query(
      `INSERT INTO reviews (tour_id, customer_name, rating, review_text, is_featured, status)
       VALUES (?, ?, ?, ?, 0, 'pending')`,
      [Number(tourId), String(customerName).trim(), ratingNum, String(reviewText).trim()]
    );

    const review = await fetchReview(result.insertId);
    return ApiResponse.success(res, 201, 'Review submitted successfully; pending approval', review);
  } catch (error) {
    next(error);
  }
};

/* ---------- GET /reviews ----------
   featured=true; status=all*; status=...*; tourId; default approved   (* = admin JWT) */
exports.getReviews = async (req, res, next) => {
  try {
    const { featured, status = 'approved', tourId } = req.query;

    const conditions = [];
    const params = [];

    if (status !== 'all') {
      if (!REVIEW_STATUSES.includes(status)) return next(new AppError(`status must be 'all' or one of: ${REVIEW_STATUSES.join(', ')}`, 400));
      conditions.push('status = ?');
      params.push(status);
    }
    if (featured === 'true' || featured === '1') conditions.push('is_featured = 1');
    if (tourId) { conditions.push('tour_id = ?'); params.push(Number(tourId)); }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows] = await pool.query(
      `SELECT * FROM reviews ${whereClause} ORDER BY created_at DESC, id DESC`,
      params
    );

    return ApiResponse.success(res, 200, 'Reviews retrieved successfully', (rows || []).map(mapReview));
  } catch (error) {
    next(error);
  }
};

/* ---------- PATCH /reviews/:id/status (admin) ---------- */
exports.updateReviewStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, isFeatured } = req.body || {};

    if (status === undefined && isFeatured === undefined) {
      return next(new AppError('Provide status or isFeatured', 400));
    }
    if (status !== undefined && !REVIEW_STATUSES.includes(status)) {
      return next(new AppError(`status must be one of: ${REVIEW_STATUSES.join(', ')}`, 400));
    }

    const [existing] = await pool.query('SELECT id FROM reviews WHERE id = ?', [id]);
    if (!existing || existing.length === 0) return next(new AppError('Review not found', 404));

    const updateFields = [];
    const params = [];
    if (status !== undefined) { updateFields.push('status = ?'); params.push(status); }
    if (isFeatured !== undefined) { updateFields.push('is_featured = ?'); params.push(isFeatured ? 1 : 0); }

    params.push(id);
    await pool.query(`UPDATE reviews SET ${updateFields.join(', ')} WHERE id = ?`, params);

    const review = await fetchReview(id);
    return ApiResponse.success(res, 200, 'Review status updated successfully', review);
  } catch (error) {
    next(error);
  }
};
