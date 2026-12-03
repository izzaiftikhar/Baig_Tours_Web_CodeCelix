
import express from 'express';
import { getMonthlyReport } from '../controllers/monthlyReportController.js';
import verifyToken from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/monthly', verifyToken, getMonthlyReport);

export default router;
