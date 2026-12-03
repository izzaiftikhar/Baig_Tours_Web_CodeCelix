
import pool from '../config/db.js';
import ApiResponse from '../utils/apiResponse.js';
import AppError from '../utils/appError.js';

// GET ALL WEBSITE SETTINGS
export const getWebsiteSettings = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      'SELECT setting_key, setting_value FROM website_settings ORDER BY setting_key'
    );

    const settings = {};

    rows.forEach((row) => {
      settings[row.setting_key] = row.setting_value;
    });

    return ApiResponse.success(
      res,
      200,
      'Website settings retrieved successfully',
      settings
    );
  } catch (error) {
    next(error);
  }
};

// GET A SINGLE WEBSITE SETTING
export const getWebsiteSetting = async (req, res, next) => {
  try {
    const { key } = req.params;

    const [rows] = await pool.execute(
      'SELECT setting_key, setting_value FROM website_settings WHERE setting_key = ?',
      [key]
    );

    if (rows.length === 0) {
      return next(new AppError('Website setting not found', 404));
    }

    return ApiResponse.success(
      res,
      200,
      'Website setting retrieved successfully',
      rows[0]
    );
  } catch (error) {
    next(error);
  }
};

// UPDATE WEBSITE SETTINGS (ADMIN)
export const updateWebsiteSettings = async (req, res, next) => {
  let connection;

  try {
    const settings = req.body;

    if (
      !settings ||
      typeof settings !== 'object' ||
      Array.isArray(settings) ||
      Object.keys(settings).length === 0
    ) {
      return next(new AppError('Please provide valid settings', 400));
    }

    connection = await pool.getConnection();
    await connection.beginTransaction();

    for (const [key, value] of Object.entries(settings)) {
      if (!key.trim() || value === undefined) {
        throw new AppError('Invalid setting key or value', 400);
      }

      const settingValue =
        typeof value === 'string' ? value : JSON.stringify(value);

      await connection.execute(
        `INSERT INTO website_settings (setting_key, setting_value)
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE setting_value = ?`,
        [key.trim(), settingValue, settingValue]
      );
    }

    await connection.commit();

    return ApiResponse.success(
      res,
      200,
      'Website settings updated successfully'
    );
  } catch (error) {
    if (connection) await connection.rollback();
    next(error);
  } finally {
    if (connection) connection.release();
  }
};
