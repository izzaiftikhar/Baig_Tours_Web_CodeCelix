import express from 'express';
import validate from '../middlewares/validationMiddleware.js';
import { createInquirySchema } from '../inputValidation/inquiries.js';
import { createInquiry, listInquiryFilter } from '../controllers/inquiriesController.js';
import verifyToken from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/', validate(createInquirySchema), createInquiry);
router.get('/', verifyToken, listInquiryFilter);

export default router;
