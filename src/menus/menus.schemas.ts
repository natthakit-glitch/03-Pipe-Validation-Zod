import { z } from 'zod';
import { paginationQueryShape } from '../common/query-schemas.js';
import { MENU_CATEGORIES } from './menus.data.js';

const menuFields = z
  .object({
    name: z.string().trim().min(1).max(120),
    shop: z.string().trim().min(1).max(60),
    category: z.enum(MENU_CATEGORIES),
    price: z.number().int().min(10).max(500),
    spicyLevel: z.number().int().min(0).max(5),
  })
  .strict();

export const menuSchema = menuFields.refine(
  ({ category, spicyLevel }) =>
    !['drink', 'dessert'].includes(category) || spicyLevel === 0,
  {
    path: ['spicyLevel'],
    message: 'เครื่องดื่มและของหวานต้องมี spicyLevel เป็น 0',
  },
);

export const createMenuSchema = menuSchema;
export const updateMenuSchema = menuFields.partial().refine(
  ({ category, spicyLevel }) =>
    category === undefined ||
    !['drink', 'dessert'].includes(category) ||
    spicyLevel === undefined ||
    spicyLevel === 0,
  {
    path: ['spicyLevel'],
    message: 'เครื่องดื่มและของหวานต้องมี spicyLevel เป็น 0',
  },
);

const nonNegativeIntegerQuery = z
  .string()
  .regex(/^(0|[1-9]\d*)$/)
  .transform(Number)
  .pipe(z.number().int().nonnegative());

export const menuQuerySchema = z
  .object({
    category: z.enum(MENU_CATEGORIES).optional(),
    shop: z.string().optional(),
    maxPrice: nonNegativeIntegerQuery.optional(),
    ...paginationQueryShape,
  })
  .strict();

export type MenuInput = z.infer<typeof menuSchema>;
export type MenuUpdate = z.infer<typeof updateMenuSchema>;
export type MenuQuery = z.infer<typeof menuQuerySchema>;
