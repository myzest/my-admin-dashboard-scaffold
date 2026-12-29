import { getSiteName } from '../../config/site.js';
import { getTranslator, DEFAULT_LOCALE } from '../../i18n/config.js';

export function createOpenApiDocument(components, locale = DEFAULT_LOCALE) {
  const t = getTranslator(locale);
  return {
    openapi: '3.1.0',
    info: {
      title: `${getSiteName(locale)} API`,
      version: '1.0.0',
      description: t('apiDocs.description'),
    },
    servers: [{ url: '/', description: t('apiDocs.server') }],
    paths: {
      '/health': {
        get: {
          operationId: 'getHealth',
          summary: t('apiDocs.health'),
          description: t('apiDocs.healthDescription'),
          security: [],
          responses: {
            200: {
              description: t('apiDocs.ok'),
              headers: {
                'X-Request-Id': {
                  description: t('apiDocs.requestId'),
                  schema: { type: 'string', format: 'uuid' },
                },
              },
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/HealthResponse' },
                  example: { status: true, data: { status: 'ok' }, error: {} },
                },
              },
            },
            405: {
              description: t('apiDocs.method'),
              content: {
                'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
              },
            },
            500: {
              description: t('apiDocs.error'),
              content: {
                'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
              },
            },
          },
        },
      },
    },
    components,
  };
}
