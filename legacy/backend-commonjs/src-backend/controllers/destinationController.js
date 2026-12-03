const ApiResponse = require('../utils/apiResponse');
const AppError = require('../utils/appError');
const pool = require('../config/db');

const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-');
};

exports.getDestinations = async (req, res, next) => {
  try {
    const { country, popular } = req.query;
    let conditions = [];
    let params = [];

    if (country) {
      conditions.push('country = ?');
      params.push(country);
    }
    if (popular === 'true' || popular === '1') {
      conditions.push('is_popular = 1');
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const [destinations] = await pool.query(
      `SELECT id, name, slug, country, image_url AS imageUrl, description,
              is_popular AS isPopular, created_at AS createdAt
       FROM destinations ${where}
       ORDER BY is_popular DESC, name ASC`,
      params
    );

    return ApiResponse.success(res, 200, 'Destinations retrieved successfully', destinations);
  } catch (error) {
    next(error);
  }
};

exports.createDestination = async (req, res, next) => {
  try {
    const { name, country, imageUrl, description, isPopular } = req.body || {};

    if (!name) {
      return next(new AppError('Destination name is required', 400));
    }

    const slug = req.body.slug ? slugify(req.body.slug) : slugify(name);

    const [result] = await pool.query(
      `INSERT INTO destinations (name, slug, country, image_url, description, is_popular)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name, slug, country || 'Pakistan', imageUrl || '', description || '', isPopular ? 1 : 0]
    );

    return ApiResponse.success(res, 201, 'Destination created successfully', {
      id: result.insertId,
      name,
      slug
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return next(new AppError('A destination with this slug or name already exists', 400));
    }
    next(error);
  }
};

exports.updateDestination = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, country, imageUrl, description, isPopular } = req.body || {};

    let updateFields = [];
    let params = [];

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

    if (updateFields.length === 0) {
      return next(new AppError('No fields provided for update', 400));
    }

    params.push(id);
    const [result] = await pool.query(
      `UPDATE destinations SET ${updateFields.join(', ')} WHERE id = ?`,
      params
    );

    if (result.affectedRows === 0) {
      return next(new AppError('Destination not found', 404));
    }

    return ApiResponse.success(res, 200, 'Destination updated successfully');
  } catch (error) {
    next(error);
  }
};

exports.deleteDestination = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM destinations WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return next(new AppError('Destination not found', 404));
    }

    return ApiResponse.success(res, 200, 'Destination deleted successfully');
  } catch (error) {
    next(error);
  }
};

exports.getCategories = async (req, res, next) => {
  try {
    const [categories] = await pool.query(
      'SELECT id, name, slug, description, icon_url AS iconUrl FROM tour_categories ORDER BY name ASC'
    );
    return ApiResponse.success(res, 200, 'Tour categories retrieved successfully', categories);
  } catch (error) {
    next(error);
  }
};
