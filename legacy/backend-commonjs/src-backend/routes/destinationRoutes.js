const express = require('express');
const destinationController = require('../controllers/destinationController');
const verifyToken = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/destinations', destinationController.getDestinations);
router.post('/destinations', verifyToken, destinationController.createDestination);
router.put('/destinations/:id', verifyToken, destinationController.updateDestination);
router.delete('/destinations/:id', verifyToken, destinationController.deleteDestination);
router.get('/categories', destinationController.getCategories);
router.get('/destinations/categories', destinationController.getCategories);

module.exports = router;
