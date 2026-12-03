const express = require('express');
const reviewController = require('../controllers/reviewController');
const verifyToken = require('../middlewares/authMiddleware');

const router = express.Router();

// Public: submit a review -> pending.
router.post('/', reviewController.createReview);

// Public: featured=true; tourId; default approved.
// Admin-only (JWT): status=all or status=<non-approved>.
const requireAdminForStatus = (req, res, next) => {
  const s = req.query.status;
  const adminOnly = s === 'all' || (s !== undefined && s !== 'approved');
  if (!adminOnly) return next();
  return verifyToken(req, res, next);
};
router.get('/', requireAdminForStatus, reviewController.getReviews);

// Admin: approve/reject/feature.
router.patch('/:id/status', verifyToken, reviewController.updateReviewStatus);

module.exports = router;
