// Unlabelled Zod issues (e.g. an invalid JSON type) must not leak library text.
function getValidationKey(issue) {
  return issue.message.startsWith('validation.') ? issue.message : 'validation.invalid';
}

export function createFieldRules(schema, renderMessage) {
  return [
    {
      required: !schema.safeParse(undefined).success,
      ignoreEmptyString: false,
      validator(value, callback) {
        const result = schema.safeParse(value);
        callback(
          result.success ? undefined : renderMessage(getValidationKey(result.error.issues[0])),
        );
      },
    },
  ];
}

export function getValidationFields(error) {
  const fields = new Map();
  for (const issue of error.issues) {
    const [field] = issue.path;
    if (
      issue.code !== 'unrecognized_keys' &&
      issue.path.length === 1 &&
      typeof field === 'string' &&
      /^[a-zA-Z][a-zA-Z0-9]*$/.test(field) &&
      !['constructor', 'prototype'].includes(field) &&
      !fields.has(field)
    ) {
      fields.set(field, getValidationKey(issue));
    }
  }
  return Object.fromEntries(fields);
}
