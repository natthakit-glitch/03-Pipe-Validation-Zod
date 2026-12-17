import { z } from 'zod';
import { paginationQueryShape } from '../common/query-schemas.js';
import { BOOKING_ROOMS } from './bookings.data.js';

const bookingDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return (
      !Number.isNaN(parsed.getTime()) &&
      parsed.toISOString().slice(0, 10) === value
    );
  }, 'date ต้องเป็นวันที่จริงในรูปแบบ YYYY-MM-DD');

const bookingFields = z
  .object({
    room: z.enum(BOOKING_ROOMS),
    bookedBy: z.string().trim().min(1).max(80),
    date: bookingDateSchema,
    startHour: z.number().int().min(8).max(18),
    hours: z.number().int().min(1).max(4),
  })
  .strict();

export const bookingSchema = bookingFields.refine(
  ({ startHour, hours }) => startHour + hours <= 20,
  {
    path: ['hours'],
    message: 'เวลาสิ้นสุดการจองต้องไม่เกิน 20 นาฬิกา',
  },
);

export const createBookingSchema = bookingSchema;
export const updateBookingSchema = bookingFields.partial().refine(
  ({ startHour, hours }) =>
    startHour === undefined || hours === undefined || startHour + hours <= 20,
  {
    path: ['hours'],
    message: 'เวลาสิ้นสุดการจองต้องไม่เกิน 20 นาฬิกา',
  },
);

export const bookingQuerySchema = z
  .object({
    room: z.enum(BOOKING_ROOMS).optional(),
    date: bookingDateSchema.optional(),
    ...paginationQueryShape,
  })
  .strict();

export type BookingInput = z.infer<typeof bookingSchema>;
export type BookingUpdate = z.infer<typeof updateBookingSchema>;
export type BookingQuery = z.infer<typeof bookingQuerySchema>;
