import express from 'express';

import authRoutes from './authRoutes.js';
import tourRoutes from './tourRoutes.js';
import destinationRoutes from './destinationRoutes.js';
import mediaRoutes from './mediaRoutes.js';
import bookingRoutes from './bookingRoutes.js';
import customerRoutes from './customerRoutes.js';
import inquiriesRoutes from './inquiriesRoutes.js';
import reviewRoutes from './reviewRoutes.js';
import blogRoutes from './blogRoutes.js';
import galleryRoutes from './galleryRoutes.js';
import websiteSettingsRoutes from './websiteSettingsRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import reportRoutes from './reportRoutes.js';
import { getCategories } from '../controllers/destinationController.js';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/tours', tourRoutes);
router.use('/destinations', destinationRoutes);
router.get('/categories', getCategories);
router.use('/media', mediaRoutes);
router.use('/bookings', bookingRoutes);
router.use('/customers', customerRoutes);
router.use('/inquiries', inquiriesRoutes);
router.use('/reviews', reviewRoutes);
router.use('/blogs', blogRoutes);
router.use('/gallery', galleryRoutes);
router.use('/settings', websiteSettingsRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/reports', reportRoutes);

export default router;
