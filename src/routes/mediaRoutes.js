
import express from 'express';
import mediaController from '../controllers/mediaController.js';
import upload from '../middlewares/uploadMiddleware.js';
import verifyToken from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post(
  '/upload',
  verifyToken,
  upload.single('file'),
  mediaController.uploadMedia
);

export default router;
