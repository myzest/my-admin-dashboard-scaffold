import { z } from 'zod';
import { currentPasswordSchema } from '../users/client.js';

export const loginSchema = z
  .object({
    username: z
      .string({ error: 'validation.account' })
      .trim()
      .min(1, 'validation.account')
      .max(64, 'validation.usernameMax'),
    password: currentPasswordSchema,
  })
  .strict();
