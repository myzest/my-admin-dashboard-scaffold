export class HttpError extends Error {
  constructor(status, code, messageKey, fields) {
    super(messageKey);
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}
