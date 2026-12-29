import { z } from 'zod';
import { createOpenApiDocument } from './document.js';

export const healthResponseSchema = z.strictObject({
  status: z.literal(true),
  data: z.strictObject({ status: z.literal('ok') }),
  error: z.strictObject({}),
});

export const errorResponseSchema = z.strictObject({
  status: z.literal(false),
  data: z.strictObject({}),
  error: z.strictObject({
    code: z.string(),
    message: z.string(),
    fields: z.record(z.string(), z.string()).optional(),
  }),
});

export const openApiDocument = createOpenApiDocument({
  schemas: {
    HealthResponse: z.toJSONSchema(healthResponseSchema, { target: 'draft-2020-12' }),
    ErrorResponse: z.toJSONSchema(errorResponseSchema, { target: 'draft-2020-12' }),
  },
});
