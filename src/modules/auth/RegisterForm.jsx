import { useTranslations } from 'use-intl';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Alert, Button, Form, Spin } from '@arco-design/web-react';
import useSWR from 'swr';
import { request } from '@/lib/request';
import useSubmit from '@/lib/useSubmit';
import RequestError from '@/components/RequestError';
import useFormErrors from '@/components/useFormErrors';
import AccountFields from './AccountFields';
import AuthPanel from './AuthPanel';
import styles from './AuthPanel.module.css';

export default function RegisterForm() {
  const t = useTranslations();
  const router = useRouter();
  const { isSubmitting, error, createSubmitHandler } = useSubmit();
  const form = useFormErrors(error);
  const { data, error: loadError, isLoading, mutate } = useSWR('/api/auth/registration');

  const register = createSubmitHandler(async (values) => {
    try {
      await request('/api/auth/register', { method: 'POST', body: values });
    } catch (requestError) {
      if (requestError.code === 'REGISTRATION_CLOSED') await mutate();
      throw requestError;
    }
    await router.replace('/login?registered=1');
  });

  return (
    <AuthPanel title={t('auth.createAccount')} documentTitle={t('auth.register')}>
      <RequestError error={loadError} onRetry={() => mutate()} />
      {isLoading ? <Spin tip={t('common.loading')} /> : null}
      {!loadError && data?.allowRegistration === false ? (
        <Alert type="info" content={t('auth.registrationClosed')} />
      ) : null}
      {data?.allowRegistration ? (
        <>
          <RequestError error={error} />
          <Form
            form={form}
            id="register-form"
            layout="vertical"
            size="large"
            onSubmit={register}
            disabled={isSubmitting}
          >
            <AccountFields includePassword />
            <Button type="primary" htmlType="submit" long size="large" loading={isSubmitting}>
              {t('auth.createAccount')}
            </Button>
          </Form>
        </>
      ) : null}
      <p className={styles.footer}>
        <Link href="/login">{t('auth.backToSignIn')}</Link>
      </p>
    </AuthPanel>
  );
}
