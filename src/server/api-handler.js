import { randomUUID } from 'node:crypto';
import getRawBody from 'raw-body';
import mapValues from 'lodash/mapValues.js';
import { getTranslator } from '../i18n/config.js';
import { getRequestLocale } from '../i18n/server.js';
import { UniqueConstraintError } from 'sequelize';
import { ZodError } from 'zod';
import { requireUser } from '../modules/auth/server.js';
import { HttpError } from './errors.js';
import { getValidationFields } from '../lib/validation.js';

async function readBody(req) {
  if (req.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
    throw new HttpError(415, 'INVALID_CONTENT_TYPE', 'errors.contentType');
  }
  let text;
  try {
    text = await getRawBody(req, { limit: '64kb', encoding: 'utf8' });
  } catch (error) {
    if (error.type === 'entity.too.large') {
      throw new HttpError(413, 'BODY_TOO_LARGE', 'errors.bodyTooLarge');
    }
    throw new HttpError(400, 'INVALID_BODY', 'errors.invalidBody');
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new HttpError(400, 'INVALID_JSON', 'errors.invalidJson');
  }
}

function getPublicError(error) {
  if (error instanceof HttpError) return error;
  if (error instanceof ZodError) {
    return new HttpError(400, 'VALIDATION_ERROR', 'errors.validation', getValidationFields(error));
  }
  if (error instanceof UniqueConstraintError) {
    return new HttpError(409, 'DUPLICATE_RECORD', 'errors.duplicate');
  }
  return new HttpError(500, 'INTERNAL_ERROR', 'errors.unavailable');
}

export function createApiHandler(routes, { authenticated = true, role = 'admin' } = {}) {
  return async function apiHandler(req, res) {
    const requestId = randomUUID();
    res.setHeader('X-Request-Id', requestId);
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    try {
      const route = routes[req.method];
      if (!Object.hasOwn(routes, req.method) || typeof route !== 'function') {
        res.setHeader('Allow', Object.keys(routes).join(', '));
        throw new HttpError(405, 'METHOD_NOT_ALLOWED', 'errors.method');
      }
      const user = authenticated ? await requireUser(req, res, role) : null;
      const body = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)
        ? await readBody(req)
        : undefined;
      const data = await route({ req, res, body, user });
      // Next.js json/send can turn even errors into empty 304s. These APIs are never cacheable.
      res.end(JSON.stringify({ status: true, data, error: {} }));
    } catch (error) {
      const publicError = getPublicError(error);
      const t = getTranslator(getRequestLocale(req));
      if (publicError.status >= 500) {
        // Deliberately exclude request bodies, cookies, SQL and credential-bearing error text.
        console.error(
          JSON.stringify({
            requestId,
            method: req.method,
            path: req.url?.split('?')[0],
            error: error.name,
            code: error.original?.code,
          }),
        );
      }
      res.status(publicError.status).end(
        JSON.stringify({
          status: false,
          data: {},
          error: {
            code: publicError.code,
            message: t(publicError.message),
            ...(publicError.fields && Object.keys(publicError.fields).length
              ? { fields: mapValues(publicError.fields, (key) => t(key)) }
              : {}),
          },
        }),
      );
    }
  };
}
