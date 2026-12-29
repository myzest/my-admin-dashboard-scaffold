import { useTranslations } from 'use-intl';
import { Form, Input } from '@arco-design/web-react';
import { createUserSchema } from '@/modules/users/client';
import { getFieldRules } from '@/components/field-rules';
import NewPasswordField from './NewPasswordField';

export default function AccountFields({ includePassword = false }) {
  const t = useTranslations();
  return (
    <>
      <Form.Item
        label={t('common.username')}
        field="username"
        rules={getFieldRules(createUserSchema.shape.username)}
      >
        <Input autoComplete="username" placeholder={t('auth.usernameHint')} maxLength={64} />
      </Form.Item>
      <Form.Item
        label={t('common.displayName')}
        field="displayName"
        rules={getFieldRules(createUserSchema.shape.displayName)}
      >
        <Input placeholder={t('auth.displayNameHint')} autoComplete="nickname" maxLength={64} />
      </Form.Item>
      {includePassword ? <NewPasswordField /> : null}
    </>
  );
}
