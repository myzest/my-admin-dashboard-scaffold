import { z } from 'zod';

export const usernameSchema = z
  .string({ error: 'validation.username' })
  .trim()
  .min(5, 'validation.usernameMin')
  .max(64, 'validation.usernameMax')
  .regex(/^[a-zA-Z0-9_-]+$/, 'validation.usernameFormat');

export const currentPasswordSchema = z
  .string({ error: 'validation.password' })
  .min(1, 'validation.password')
  .max(72, 'validation.passwordMax')
  .refine((value) => new TextEncoder().encode(value).length <= 72, 'validation.passwordMax');

export const passwordSchema = currentPasswordSchema.min(6, 'validation.passwordMin');

const displayNameSchema = z.string().trim().max(64, 'validation.displayNameMax').default('');
const pageSchema = z.coerce.number().int().min(1).max(10000).default(1);
const pageSizeSchema = z.coerce.number().int().min(1).max(100).default(10);

export const userIdSchema = z.coerce.number().int().positive().max(2147483647);

export const initialAdminSchema = z
  .object({ username: usernameSchema, password: passwordSchema })
  .strict();

export const createUserSchema = z
  .object({ username: usernameSchema, displayName: displayNameSchema, password: passwordSchema })
  .strict();

export const updateUserSchema = createUserSchema.omit({ password: true });

export const userStatusSchema = z.object({ isEnabled: z.boolean() }).strict();

export const resetPasswordSchema = z.object({ newPassword: passwordSchema }).strict();

export const userQuerySchema = z.object({
  page: pageSchema,
  pageSize: pageSizeSchema,
  search: z.string().trim().max(64).default(''),
});

export const changePasswordSchema = z
  .object({
    currentPassword: currentPasswordSchema,
    newPassword: passwordSchema,
  })
  .strict();

export const balanceChangeSchema = z
  .object({
    direction: z.enum(['increase', 'decrease']),
    amount: z
      .string({ error: 'validation.amount' })
      .trim()
      .regex(/^\d{1,16}(?:\.\d{1,4})?$/, 'validation.amountFormat')
      .refine((value) => /[1-9]/.test(value), 'validation.amountPositive'),
    reason: z
      .string({ error: 'validation.reason' })
      .trim()
      .min(1, 'validation.reason')
      .max(500, 'validation.reasonMax'),
    operationId: z
      .string()
      .uuid('validation.operationId')
      .transform((value) => value.toLowerCase()),
  })
  .strict();

export const balanceLogQuerySchema = z.object({
  page: pageSchema,
  pageSize: pageSizeSchema,
  userId: userIdSchema.optional(),
});

export const myBalanceLogQuerySchema = z.object({
  page: pageSchema,
  pageSize: pageSizeSchema,
  userId: z.never().optional(),
});
