import express from 'express';
import validate from '../middlewares/validationMiddleware.js';
import { createReviewSchema, updateReviewStatusSchema } from '../inputValidation/reviews.js';
import { createReview, listReviews, updateReviewStatus } from '../controllers/reviewsController.js';
import verifyToken from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', listReviews);
router.post('/', validate(createReviewSchema), createReview);
router.patch('/:id/status', verifyToken, validate(updateReviewStatusSchema), updateReviewStatus);

export default router;
