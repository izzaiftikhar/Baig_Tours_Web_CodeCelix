const express = require('express');
const authRoutes = require('./authRoutes');
const tourRoutes = require('./tourRoutes');
const destinationRoutes = require('./destinationRoutes');
const mediaRoutes = require('./mediaRoutes');
const bookingRoutes = require('./bookingRoutes');
const adminRoutes = require('./adminRoutes');
const reviewRoutes = require('./reviewRoutes');
const siteRoutes = require('./siteRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/tours', tourRoutes);
router.use('/media', mediaRoutes);
router.use('/bookings', bookingRoutes);
router.use('/admin', adminRoutes);
router.use('/reviews', reviewRoutes);
router.use('/', destinationRoutes);
router.use('/', siteRoutes);

module.exports = router;
