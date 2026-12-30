import { useTranslations } from 'use-intl';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Alert, Button, Form, Input } from '@arco-design/web-react';
import { IconLock, IconUser } from '@arco-design/web-react/icon';
import useSWR from 'swr';
import { request } from '@/lib/request';
import { notifySessionChange } from '@/lib/useSessionSync';
import useSubmit from '@/lib/useSubmit';
import { getHomePath } from '@/config/access';
import RequestError from '@/components/RequestError';
import useFormErrors from '@/components/useFormErrors';
import { getFieldRules } from '@/components/field-rules';
import { loginSchema } from './schema';
import AuthPanel from './AuthPanel';
import styles from './AuthPanel.module.css';

export default function LoginForm() {
  const t = useTranslations();
  const { isSubmitting, error, createSubmitHandler } = useSubmit();
  const form = useFormErrors(error);
  const router = useRouter();
  const { data: registration, error: registrationError, mutate } = useSWR('/api/auth/registration');

  const login = createSubmitHandler(async (values) => {
    const result = await request('/api/auth/login', { method: 'POST', body: values });
    notifySessionChange();
    await router.replace(getHomePath(result.user));
  });

  return (
    <AuthPanel title={t('auth.signInTitle')} documentTitle={t('auth.signIn')}>
      {router.query.registered === '1' ? (
        <Alert type="success" content={t('auth.registered')} className={styles.error} />
      ) : null}
      {router.query.passwordChanged === '1' ? (
        <Alert type="success" content={t('auth.passwordChanged')} className={styles.error} />
      ) : null}
      <RequestError error={error} />
      <Form
        form={form}
        id="login-form"
        layout="vertical"
        size="large"
        onSubmit={login}
        disabled={isSubmitting}
      >
        <Form.Item
          label={t('auth.account')}
          field="username"
          rules={getFieldRules(loginSchema.shape.username)}
        >
          <Input
            prefix={<IconUser />}
            autoComplete="username"
            placeholder={t('auth.enterAccount')}
            maxLength={64}
          />
        </Form.Item>
        <Form.Item
          label={t('auth.password')}
          field="password"
          rules={getFieldRules(loginSchema.shape.password)}
        >
          <Input.Password
            prefix={<IconLock />}
            autoComplete="current-password"
            placeholder={t('auth.enterPassword')}
            maxLength={72}
          />
        </Form.Item>
        <Button type="primary" htmlType="submit" long size="large" loading={isSubmitting}>
          {t('auth.signIn')}
        </Button>
      </Form>
      <RequestError error={registrationError} onRetry={() => mutate()} />
      {registration?.allowRegistration ? (
        <p className={styles.footer}>
          {t('auth.noAccount')}
          <Link href="/register">{t('auth.createAccount')}</Link>
        </p>
      ) : null}
    </AuthPanel>
  );
}
