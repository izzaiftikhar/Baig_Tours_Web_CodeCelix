
import express from 'express';

import {
  getDestinations,
  createDestination,
  updateDestination,
  deleteDestination,
  getCategories,
  getPopularDestinationStats
} from '../controllers/destinationController.js';

import verifyToken from '../middlewares/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/categories', getCategories);
router.get('/popular-stats', verifyToken, getPopularDestinationStats);
router.get('/', getDestinations);

// Protected admin routes
router.post('/', verifyToken, createDestination);
router.put('/:id', verifyToken, updateDestination);
router.delete('/:id', verifyToken, deleteDestination);

export default router;
