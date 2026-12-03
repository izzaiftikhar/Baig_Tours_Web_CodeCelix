
import express from 'express';
import {
  getTours,
  getTourBySlug,
  createTour,
  updateTour,
  deleteTour
} from '../controllers/tourController.js';
import verifyToken from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', getTours);
router.get('/:slug', getTourBySlug);
router.post('/', verifyToken, createTour);
router.put('/:id', verifyToken, updateTour);
router.delete('/:id', verifyToken, deleteTour);

export default router;
