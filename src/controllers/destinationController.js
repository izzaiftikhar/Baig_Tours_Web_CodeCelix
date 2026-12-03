
import ApiResponse from '../utils/apiResponse.js';
import AppError from '../utils/appError.js';
import pool from '../config/db.js';

const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-');
};

// GET ALL DESTINATIONS
const getDestinations = async (req, res, next) => {
  try {
    const { country, popular } = req.query;

    const conditions = [];
    const params = [];

    if (country) {
      conditions.push('country = ?');
      params.push(country);
    }

    if (popular === 'true' || popular === '1') {
      conditions.push('is_popular = 1');
    }

    const where = conditions.length
      ? `WHERE ${conditions.join(' AND ')}`
      : '';

    const [destinations] = await pool.query(
      `SELECT id, name, slug, country, image_url,
              description, is_popular, created_at
       FROM destinations
       ${where}
       ORDER BY is_popular DESC, name ASC`,
      params
    );

    return ApiResponse.success(
      res, 200, 'Destinations retrieved successfully', destinations
    );
  } catch (error) {
    next(error);
  }
};

// CREATE DESTINATION
const createDestination = async (req, res, next) => {
  try {
    const { name, country, imageUrl, description, isPopular } = req.body || {};

    if (!name) {
      return next(new AppError('Destination name is required', 400));
    }

    const slug = req.body.slug ? slugify(req.body.slug) : slugify(name);

    const [result] = await pool.query(
      `INSERT INTO destinations
       (name, slug, country, image_url, description, is_popular)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        name,
        slug,
        country || 'Pakistan',
        imageUrl || '',
        description || '',
        isPopular ? 1 : 0
      ]
    );

    return ApiResponse.success(res, 201, 'Destination created successfully', {
      id: result.insertId,
      name,
      slug
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return next(new AppError(
        'A destination with this slug or name already exists', 400
      ));
    }
    next(error);
  }
};

// UPDATE DESTINATION
const updateDestination = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, country, imageUrl, description, isPopular } = req.body || {};

    const updateFields = [];
    const params = [];

    if (name) {
      updateFields.push('name = ?', 'slug = ?');
      params.push(name, slugify(name));
    }

    if (country) {
      updateFields.push('country = ?');
      params.push(country);
    }

    if (imageUrl !== undefined) {
      updateFields.push('image_url = ?');
      params.push(imageUrl);
    }

    if (description !== undefined) {
      updateFields.push('description = ?');
      params.push(description);
    }

    if (isPopular !== undefined) {
      updateFields.push('is_popular = ?');
      params.push(isPopular ? 1 : 0);
    }

    if (!updateFields.length) {
      return next(new AppError('No fields provided for update', 400));
    }

    params.push(id);

    const [result] = await pool.query(
      `UPDATE destinations
       SET ${updateFields.join(', ')}
       WHERE id = ?`,
      params
    );

    if (!result.affectedRows) {
      return next(new AppError('Destination not found', 404));
    }

    return ApiResponse.success(res, 200, 'Destination updated successfully');
  } catch (error) {
    next(error);
  }
};

// DELETE DESTINATION
const deleteDestination = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query(
      'DELETE FROM destinations WHERE id = ?',
      [id]
    );

    if (!result.affectedRows) {
      return next(new AppError('Destination not found', 404));
    }

    return ApiResponse.success(res, 200, 'Destination deleted successfully');
  } catch (error) {
    next(error);
  }
};

// GET TOUR CATEGORIES
const getCategories = async (req, res, next) => {
  try {
    const [categories] = await pool.query(
      'SELECT * FROM tour_categories ORDER BY name ASC'
    );

    return ApiResponse.success(
      res, 200, 'Tour categories retrieved successfully', categories
    );
  } catch (error) {
    next(error);
  }
};

// GET POPULAR DESTINATION STATISTICS
const getPopularDestinationStats = async (req, res, next) => {
  try {
    const [destinations] = await pool.query(`
      SELECT
        d.id,
        d.name,
        d.country,
        d.image_url,
        COUNT(DISTINCT b.id) AS total_bookings,
        COUNT(DISTINCT CASE
          WHEN b.booking_status = 'confirmed' THEN b.id
        END) AS confirmed_bookings,
        COALESCE(SUM(CASE
          WHEN b.booking_status != 'cancelled' THEN b.total_amount
          ELSE 0
        END), 0) AS total_booking_value
      FROM destinations d
      LEFT JOIN tours t ON t.destination_id = d.id
      LEFT JOIN bookings b ON b.tour_id = t.id
      WHERE d.is_popular = 1
      GROUP BY d.id, d.name, d.country, d.image_url
      ORDER BY total_bookings DESC
    `);

    return ApiResponse.success(
      res,
      200,
      'Popular destination statistics retrieved successfully',
      destinations
    );
  } catch (error) {
    next(error);
  }
};

export {
  getDestinations,
  createDestination,
  updateDestination,
  deleteDestination,
  getCategories,
  getPopularDestinationStats
};
