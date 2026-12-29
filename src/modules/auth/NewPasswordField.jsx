import { useTranslations } from 'use-intl';
import { Form, Input } from '@arco-design/web-react';
import { passwordSchema } from '@/modules/users/client';
import { getFieldRules } from '@/components/field-rules';

export default function NewPasswordField({ field = 'password', label }) {
  const t = useTranslations();
  return (
    <Form.Item
      label={label ?? t('auth.password')}
      field={field}
      rules={getFieldRules(passwordSchema)}
    >
      <Input.Password
        placeholder={t('auth.passwordHint')}
        autoComplete="new-password"
        maxLength={72}
      />
    </Form.Item>
  );
}
