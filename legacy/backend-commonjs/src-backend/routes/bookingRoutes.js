const express = require('express');
const bookingController = require('../controllers/bookingController');
const verifyToken = require('../middlewares/authMiddleware');

const router = express.Router();

// Public guest booking.
router.post('/', bookingController.createBooking);

// Admin (JWT).
router.get('/', verifyToken, bookingController.getBookings);
router.get('/:id', verifyToken, bookingController.getBookingById);
router.patch('/:id/status', verifyToken, bookingController.updateBookingStatus);

module.exports = router;
