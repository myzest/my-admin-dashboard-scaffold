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
    <AuthPanel title="创建账号" documentTitle="注册">
      <RequestError error={loadError} onRetry={() => mutate()} />
      {isLoading ? <Spin tip="正在加载…" /> : null}
      {!loadError && data?.allowRegistration === false ? (
        <Alert type="info" content="当前未开放注册，请联系管理员创建账号。" />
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
              创建账号
            </Button>
          </Form>
        </>
      ) : null}
      <p className={styles.footer}>
        <Link href="/login">返回登录</Link>
      </p>
    </AuthPanel>
  );
}
