import { getClientMessage } from '../i18n/config.js';

export class ApiError extends Error {
  constructor(status, code, fallbackKey, serverError) {
    super(serverError?.message || getClientMessage(fallbackKey));
    this.name = 'ApiError';
    this.status = status;
    this.code = serverError?.code ?? code;
    this.fields = serverError?.fields;
    // Only local messages should change when the user switches languages.
    if (!serverError?.message) this.messageKey = fallbackKey;
  }
}

export async function request(url, { body, headers, ...options } = {}) {
  const hasBody = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(options.method);
  let response;
  try {
    response = await fetch(url, {
      ...options,
      credentials: 'same-origin',
      headers: { ...(hasBody ? { 'Content-Type': 'application/json' } : {}), ...headers },
      ...(hasBody ? { body: JSON.stringify(body ?? {}) } : {}),
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError(0, 'NETWORK_ERROR', 'errors.network');
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError(response.status, 'INVALID_RESPONSE', 'errors.response');
  }
  if (!payload || typeof payload.status !== 'boolean') {
    throw new ApiError(response.status, 'INVALID_RESPONSE', 'errors.responseFormat');
  }
  if (!response.ok || payload.status !== true) {
    throw new ApiError(response.status, 'REQUEST_FAILED', 'errors.request', payload.error);
  }
  if (!Object.hasOwn(payload, 'data')) {
    throw new ApiError(response.status, 'INVALID_RESPONSE', 'errors.noData');
  }
  return payload.data;
}
