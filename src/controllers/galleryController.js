import ApiResponse from '../utils/apiResponse.js';
import AppError from '../utils/appError.js';
import pool from '../config/db.js';

export const getGalleryItems = async (req, res, next) => {
  try {
    const { category, featured } = req.query;
    let conditions = ['is_active = 1'];
    let params = [];

    if (category) {
      conditions.push('category = ?');
      params.push(category);
    }

    if (featured === 'true' || featured === '1') {
      conditions.push('is_featured = 1');
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const sql = `SELECT * FROM gallery_items ${where} ORDER BY is_featured DESC, created_at DESC`;

    const [items] = await pool.query(sql, params);
    return ApiResponse.success(res, 200, 'Gallery items retrieved successfully', items);
  } catch (error) {
    next(error);
  }
};

export const createGalleryItem = async (req, res, next) => {
  try {
    const {
      title,
      imageUrl,
      image_url,
      mediaUrl,
      media_url,
      mediaType,
      media_type,
      category,
      isActive,
      is_active
    } = req.body || {};

    const finalMediaUrl = media_url || mediaUrl || image_url || imageUrl;

    if (!finalMediaUrl) {
      return next(new AppError('Media URL is required for gallery items', 400));
    }

    const type = (media_type || mediaType || 'image').toLowerCase();
    const cat = category || 'Domestic Tours';
    const active = (isActive !== undefined ? isActive : is_active !== undefined ? is_active : 1) ? 1 : 0;

    const [result] = await pool.query(
      `INSERT INTO gallery_items (title, media_type, media_url, category, is_active)
       VALUES (?, ?, ?, ?, ?)`,
      [
        title || '',
        type,
        finalMediaUrl,
        cat,
        active
      ]
    );

    const [items] = await pool.query('SELECT * FROM gallery_items WHERE id = ?', [result.insertId]);
    return ApiResponse.success(res, 201, 'Gallery item created successfully', items[0]);
  } catch (error) {
    next(error);
  }
};

export const deleteGalleryItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM gallery_items WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return next(new AppError('Gallery item not found', 404));
    }

    return ApiResponse.success(res, 200, 'Gallery item deleted successfully');
  } catch (error) {
    next(error);
  }
};
