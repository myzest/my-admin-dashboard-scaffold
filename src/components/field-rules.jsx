import { useTranslations } from 'use-intl';
import { createFieldRules } from '@/lib/validation';

function ValidationMessage({ messageKey }) {
  const t = useTranslations();
  return t(messageKey);
}

// Arco retains the validator result. A React node follows language changes without
// revalidating the field or replacing server-provided errors.
export function getFieldRules(schema) {
  return createFieldRules(schema, (messageKey) => <ValidationMessage messageKey={messageKey} />);
}
