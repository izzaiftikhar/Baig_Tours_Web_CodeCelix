
import { z } from 'zod';

export const createInquirySchema = z.object({
  name: z.string({ required_error: 'Name is required' })
    .min(3, { message: 'Name must be at least 3 characters' })
    .max(100, { message: 'Name cannot exceed 100 characters' })
    .trim(),

  email: z.string({ required_error: 'Email is required' })
    .email({ message: 'Please provide a valid email address' })
    .max(150, { message: 'Email cannot exceed 150 characters' })
    .trim(),

  phone: z.string()
    .max(40, { message: 'Phone number cannot exceed 40 characters' })
    .trim()
    .optional()
    .nullable(),

  subject: z.string()
    .max(150, { message: 'Subject cannot exceed 150 characters' })
    .trim()
    .optional()
    .nullable(),

  message: z.string({ required_error: 'Message is required' })
    .min(10, { message: 'Message must be at least 10 characters' })
    .trim()
});
 
