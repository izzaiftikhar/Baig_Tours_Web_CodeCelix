import express from 'express';
import {
  getGalleryItems,
  createGalleryItem,
  deleteGalleryItem
} from '../controllers/galleryController.js';
import verifyToken from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', getGalleryItems);
router.post('/', verifyToken, createGalleryItem);
router.delete('/:id', verifyToken, deleteGalleryItem);

export default router;
