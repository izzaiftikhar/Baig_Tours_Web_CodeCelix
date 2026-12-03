const express = require('express');
const adminController = require('../controllers/adminController');
const verifyToken = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/dashboard-stats', verifyToken, adminController.getDashboardStats);
router.get('/dashboardstats', verifyToken, adminController.getDashboardStats); // alias

module.exports = router;
