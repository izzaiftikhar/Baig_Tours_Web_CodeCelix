import ApiResponse from '../utils/apiResponse.js';
import pool from '../config/db.js';
import AppError from '../utils/appError.js';

export const createReview = async (req, res, next) => {
  try {
    const { tour_id, customer_name, rating, review_text } = req.body || {};

    if (!tour_id || !customer_name || !rating || !review_text) {
      return next(new AppError('Tour ID, customer name, rating, and review text are required', 400));
    }

    const [tours] = await pool.query('SELECT id FROM tours WHERE id = ? LIMIT 1', [tour_id]);
    if (tours.length === 0) {
      throw new AppError('Tour not found', 404);
    }

    const [result] = await pool.query(
      `INSERT INTO reviews (tour_id, customer_name, rating, review_text, is_featured, status)
       VALUES (?, ?, ?, ?, FALSE, 'pending')`,
      [tour_id, customer_name, rating, review_text]
    );

    const [reviews] = await pool.query('SELECT * FROM reviews WHERE id = ?', [result.insertId]);

    return ApiResponse.success(
      res,
      201,
      'Review submitted successfully. It will be visible after approval.',
      reviews[0]
    );
  } catch (error) {
    next(error);
  }
};

export const listReviews = async (req, res, next) => {
  try {
    const { tour_id, status, featured } = req.query;
    let conditions = [];
    let params = [];

    if (tour_id) {
      conditions.push('r.tour_id = ?');
      params.push(tour_id);
    }

    if (featured === 'true' || featured === '1') {
      conditions.push('r.is_featured = 1');
    }

    if (status) {
      conditions.push('r.status = ?');
      params.push(status);
    } else if (!req.admin) {
      conditions.push("r.status = 'approved'");
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const sql = `
      SELECT r.*, t.title AS tour_title
      FROM reviews r
      LEFT JOIN tours t ON r.tour_id = t.id
      ${where}
      ORDER BY r.created_at DESC
    `;

    const [reviews] = await pool.query(sql, params);
    return ApiResponse.success(res, 200, 'Reviews fetched successfully', reviews);
  } catch (error) {
    next(error);
  }
};

export const updateReviewStatus=async (req,res,next) => {
    try {
        const {id}=req.params;
        const {is_featured,status}=req.body;
         const [findReview] = await pool.execute(
            `SELECT id FROM reviews WHERE id = ? LIMIT 1`,
            [id]
        );
        if (findReview.length==0) {
              return next(new AppError("Review not found", 404));
        }
        const updateFields=[];
        const params=[];
    if (status !== undefined) {
      updateFields.push("status = ?");
      params.push(status);
    }

    if (is_featured !== undefined) {
      updateFields.push("is_featured = ?");
      params.push(is_featured);
    }
    if (updateFields.length === 0) {
       return next(new AppError('No valid fields provided for update', 400));
     }
    // Add booking ID as the final parameter
    params.push(id);
    
    const updateQuery = `
            UPDATE reviews
            SET ${updateFields.join(", ")}
            WHERE id = ?
        `;

     await pool.query(updateQuery, params);

    // Step 8: Fetch updated booking
    const [updatedReviews] = await pool.query(
      `SELECT * FROM reviews WHERE id = ? LIMIT 1`,
      [id],
    );

    return ApiResponse.success(
      res,
      200,
    "Reviews updated successfully",
      updatedReviews[0],
    );
    } catch (error) {
        next(error)
    }
} 