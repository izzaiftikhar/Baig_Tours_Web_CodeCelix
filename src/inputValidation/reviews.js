
import { z } from 'zod';

export const createReviewSchema = z.object({
  tour_id: z.coerce.number({ required_error: 'Tour ID is required' })
    .int({ message: 'Tour ID must be an integer' })
    .positive({ message: 'Tour ID must be greater than 0' }),

  customer_name: z.string({ required_error: 'Customer name is required' })
    .min(3, { message: 'Customer name must be at least 3 characters' })
    .max(100, { message: 'Customer name cannot exceed 100 characters' })
    .trim(),

  rating: z.coerce.number({ required_error: 'Rating is required' })
    .int({ message: 'Rating must be an integer' })
    .min(1, { message: 'Rating must be at least 1' })
    .max(5, { message: 'Rating cannot exceed 5' }),

  review_text: z.string({ required_error: 'Review text is required' })
    .min(5, { message: 'Review must be at least 5 characters' })
    .trim()
});

export const updateReviewStatusSchema = z.object({
  is_featured: z.coerce.boolean().optional(),
  status: z.enum(['pending', 'approved', 'rejected'], {
    message: 'status can only be pending, approved or rejected'
  }).optional()
});
