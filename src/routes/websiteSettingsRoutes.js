
import express from 'express';

import {
  getWebsiteSettings,
  getWebsiteSetting,
  updateWebsiteSettings
} from '../controllers/websiteSettingsController.js';

import verifyToken from '../middlewares/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/', getWebsiteSettings);
router.get('/:key', getWebsiteSetting);

// Admin route
router.put('/', verifyToken, updateWebsiteSettings);

export default router;
