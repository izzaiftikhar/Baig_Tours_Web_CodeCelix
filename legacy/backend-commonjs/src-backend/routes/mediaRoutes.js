const express = require('express');
const mediaController = require('../controllers/mediaController');
const upload = require('../middlewares/uploadMiddleware');
const verifyToken = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/upload', verifyToken, upload.single('file'), mediaController.uploadMedia);

module.exports = router;
