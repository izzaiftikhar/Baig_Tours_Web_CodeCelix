const express = require('express');
const siteController = require('../controllers/siteController');
const verifyToken = require('../middlewares/authMiddleware');

const router = express.Router();

// Gallery (public)
router.get('/gallery', siteController.getGallery);

// Website settings (public)
router.get('/settings', siteController.getSettings);

// Reviews: public reads approved/featured; `status=all` (admin listing) requires a token.
const reviewsAuth = (req, res, next) => (req.query.status === 'all' ? verifyToken(req, res, next) : next());
router.get('/reviews', reviewsAuth, siteController.getReviews);
router.post('/reviews', siteController.createReview); // public submission -> 'pending'
router.patch('/reviews/:id/status', verifyToken, siteController.updateReview); // admin

// Inquiries: public create; admin list.
router.post('/inquiries', siteController.createInquiry);
router.get('/inquiries', verifyToken, siteController.getInquiries);

module.exports = router;
