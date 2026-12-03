
import express from 'express';
import dashboardController from '../controllers/dashboardController.js';
import verifyToken from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get(
  '/stats',
  verifyToken,
  dashboardController.getDashboardStats
);

export default router;
