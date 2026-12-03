import express from 'express';
import {
  createBooking,
  updateBookingStatus,
  getBookingAndCustomerDetails,
  listBookingWithFilters,
  getBookingAndCustomerDetailsPdf,
  downloadFilteredLists
} from '../controllers/bookingController.js';
import validate from '../middlewares/validationMiddleware.js';
import { createBookingSchema, updateBookingSchema } from '../inputValidation/booking.js';
import verifyToken from '../middlewares/authMiddleware.js';

const router = express.Router();

// Public route: create guest booking
router.post('/', validate(createBookingSchema), createBooking);

// Admin protected routes
router.get('/', verifyToken, listBookingWithFilters);
router.get('/export/excel', verifyToken, downloadFilteredLists);
router.get('/:id', verifyToken, getBookingAndCustomerDetails);
router.patch('/:id/status', verifyToken, validate(updateBookingSchema), updateBookingStatus);
router.get('/:id/voucher', verifyToken, getBookingAndCustomerDetailsPdf);

export default router;
