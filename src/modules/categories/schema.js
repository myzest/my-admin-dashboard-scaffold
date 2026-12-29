import { z } from 'zod';

export const categorySchema = z
  .object({
    name: z
      .string({ error: 'validation.categoryName' })
      .trim()
      .min(1, 'validation.categoryName')
      .max(64, 'validation.categoryNameMax'),
    description: z.string().trim().max(500, 'validation.descriptionMax').default(''),
    isEnabled: z.boolean().default(true),
  })
  .strict();

export const categoryQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(10000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().max(64).default(''),
});

export const categoryIdSchema = z.coerce.number().int().positive().max(2147483647);
