import { useTranslations } from 'use-intl';
import { useRouter } from 'next/router';
import { Button, Form, Input } from '@arco-design/web-react';
import { useSWRConfig } from 'swr';
import RequestError from '@/components/RequestError';
import useFormErrors from '@/components/useFormErrors';
import { changePasswordSchema } from '@/modules/users/client';
import { getFieldRules } from '@/components/field-rules';
import { notifySessionChange } from '@/lib/useSessionSync';
import useSubmit from '@/lib/useSubmit';
import NewPasswordField from './NewPasswordField';
import useAuthRequest from './useAuthRequest';
import styles from '@/styles/workspace.module.css';

export default function PasswordForm({ endpoint }) {
  const t = useTranslations();
  const router = useRouter();
  const request = useAuthRequest();
  const { mutate } = useSWRConfig();
  const { isSubmitting, error, createSubmitHandler } = useSubmit();
  const form = useFormErrors(error);

  const updatePassword = createSubmitHandler(async (values) => {
    await request(endpoint, { method: 'POST', body: values });
    notifySessionChange();
    await mutate(() => true, undefined, { revalidate: false });
    await router.replace('/login?passwordChanged=1');
  });

  return (
    <section className={styles.panel} aria-label={t('auth.changePassword')}>
      <h2>{t('auth.changePassword')}</h2>
      <div className={styles.form}>
        <RequestError error={error} />
        <Form
          form={form}
          id="password-form"
          layout="vertical"
          onSubmit={updatePassword}
          disabled={isSubmitting}
        >
          <Form.Item
            label={t('auth.currentPassword')}
            field="currentPassword"
            rules={getFieldRules(changePasswordSchema.shape.currentPassword)}
          >
            <Input.Password
              placeholder={t('auth.enterCurrentPassword')}
              autoComplete="current-password"
              maxLength={72}
            />
          </Form.Item>
          <NewPasswordField field="newPassword" label={t('auth.newPassword')} />
          <Button type="primary" htmlType="submit" loading={isSubmitting}>
            {t('auth.changePassword')}
          </Button>
        </Form>
      </div>
    </section>
  );
}
