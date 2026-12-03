import express from 'express';
import { getBookingHistoryAndCustomerInfo } from '../controllers/bookingController.js';
import verifyToken from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', verifyToken, getBookingHistoryAndCustomerInfo);

export default router;
