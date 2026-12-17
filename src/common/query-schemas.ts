import { z } from 'zod';

const pageSchema = z
  .string()
  .regex(/^[1-9]\d*$/)
  .transform(Number)
  .pipe(z.number().int().min(1))
  .optional()
  .transform((value) => value ?? 1);

const limitSchema = z
  .string()
  .regex(/^[1-9]\d*$/)
  .transform(Number)
  .pipe(z.number().int().min(1).max(50))
  .optional()
  .transform((value) => value ?? 10);

export const paginationQueryShape = {
  page: pageSchema,
  limit: limitSchema,
};
