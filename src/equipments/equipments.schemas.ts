import { z } from 'zod';
import {
  EQUIPMENT_CATEGORIES,
  EQUIPMENT_STATUSES,
} from './equipments.data.js';
import { paginationQueryShape } from '../common/query-schemas.js';

const equipmentFields = z
  .object({
    name: z.string().trim().min(1).max(120),
    category: z.enum(EQUIPMENT_CATEGORIES),
    status: z.enum(EQUIPMENT_STATUSES),
    pricePerDay: z.number().int().min(0).max(5000),
    year: z.number().int().min(2550).max(2569),
  })
  .strict();

export const equipmentSchema = equipmentFields
  .refine(
    ({ status, pricePerDay }) => status !== 'repair' || pricePerDay === 0,
    {
      path: ['pricePerDay'],
      message: 'อุปกรณ์ที่อยู่ระหว่างซ่อมต้องมี pricePerDay เป็น 0',
    },
  );

export const createEquipmentSchema = equipmentSchema;
export const updateEquipmentSchema = equipmentFields
  .partial()
  .refine(
    ({ status, pricePerDay }) =>
      status !== 'repair' || pricePerDay === undefined || pricePerDay === 0,
    {
      path: ['pricePerDay'],
      message: 'อุปกรณ์ที่อยู่ระหว่างซ่อมต้องมี pricePerDay เป็น 0',
    },
  );

export const equipmentQuerySchema = z
  .object({
    category: z.enum(EQUIPMENT_CATEGORIES).optional(),
    status: z.enum(EQUIPMENT_STATUSES).optional(),
    ...paginationQueryShape,
  })
  .strict();

export type EquipmentInput = z.infer<typeof equipmentSchema>;
export type EquipmentUpdate = z.infer<typeof updateEquipmentSchema>;
export type EquipmentQuery = z.infer<typeof equipmentQuerySchema>;
