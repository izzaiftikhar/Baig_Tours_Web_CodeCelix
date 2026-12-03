const express = require('express');
const tourController = require('../controllers/tourController');
const verifyToken = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/', tourController.getTours);
router.get('/:slug', tourController.getTourBySlug);
router.post('/', verifyToken, tourController.createTour);
router.put('/:id', verifyToken, tourController.updateTour);
router.delete('/:id', verifyToken, tourController.deleteTour);

module.exports = router;
