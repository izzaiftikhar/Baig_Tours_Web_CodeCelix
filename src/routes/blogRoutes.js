
import express from 'express';

import {
  getBlogs,
  getBlogById,
  createBlog,
  updateBlog,
  deleteBlog,
  getBlogCategories,
  getBlogTags
} from '../controllers/blogController.js';

import verifyToken from '../middlewares/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/categories', getBlogCategories);
router.get('/tags', getBlogTags);
router.get('/', getBlogs);
router.get('/:id', getBlogById);

// Admin routes
router.get('/admin', verifyToken, getBlogs);
router.post('/', verifyToken, createBlog);
router.put('/:id', verifyToken, updateBlog);
router.delete('/:id', verifyToken, deleteBlog);

export default router;
