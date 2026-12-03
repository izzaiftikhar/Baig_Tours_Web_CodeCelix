import { z } from 'zod';

export const createBookingSchema = z.object({
  tour_id: z.coerce.number().int().positive({ message: 'Tour ID must be greater than 0' }),
  full_name: z.string().min(3, { message: 'Full name must be at least 3 characters' }).max(120).trim(),
  phone: z.string().min(7, { message: 'Invalid phone number' }).max(30).trim(),
  whatsapp: z.string().max(30).trim().optional().nullable(),
  email: z.string().email({ message: 'Please provide a valid email address' }).max(150).trim(),
  cnic_passport: z.string().max(50).trim().optional().nullable(),
  city: z.string().min(2, { message: 'City must be at least 2 characters' }).max(80).trim(),
  adults_count: z.coerce.number().int().min(1, { message: 'At least one adult is required' }).max(30,{message:'No more than 30 adults can be entered'}).default(1),
  children_count: z.coerce.number().int().min(0, { message: 'Children count cannot be negative' }).default(0),
  special_requests: z.string().trim().optional().nullable()
});

export const updateBookingSchema = z.object({
  booking_status: z.enum(['pending', 'confirmed', 'cancelled', 'completed'], {
    message: 'Booking status must be pending, confirmed, cancelled or completed'
  }).optional(),
  payment_status: z.enum(['unpaid', 'partially_paid', 'paid'], {
    message: 'Payment status must be unpaid, partially_paid or paid'
  }).optional()
});
