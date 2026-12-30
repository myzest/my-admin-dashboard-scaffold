import { useTranslations } from 'use-intl';
import { Button, Form, Message, Spin, Switch } from '@arco-design/web-react';
import useSWR from 'swr';
import { OPERATION_LOGS_ENDPOINT } from '@/config/admin-log-endpoints';
import { useAuthRequest } from '@/modules/auth/client';
import { AdminLayout } from '@/modules/auth/admin/client';
import PageHeader from '@/components/PageHeader';
import RequestError from '@/components/RequestError';
import useFormErrors from '@/components/useFormErrors';
import { getFieldRules } from '@/components/field-rules';
import useListCache from '@/lib/useListCache';
import useSubmit from '@/lib/useSubmit';
import { registrationSettingsSchema } from './schema';
import styles from '@/styles/workspace.module.css';

export default function SettingsPage({ user }) {
  const t = useTranslations();
  const [message, messageHolder] = Message.useMessage();
  const { isSubmitting, error: saveError, createSubmitHandler } = useSubmit();
  const form = useFormErrors(saveError);
  const request = useAuthRequest();
  const operationLogs = useListCache(OPERATION_LOGS_ENDPOINT);
  const { data, error, isLoading, mutate } = useSWR('/api/admin/settings/registration');

  const saveSettings = createSubmitHandler(async (values) => {
    const result = await request('/api/admin/settings/registration', {
      method: 'PUT',
      body: values,
    });
    await mutate(result, { revalidate: false });
    await operationLogs.clear();
    message.success(t('settings.saved'));
  });

  return (
    <AdminLayout user={user}>
      {messageHolder}
      <PageHeader title={t('navigation.settings')} />
      <section className={styles.panel} aria-label={t('settings.registration')}>
        <h2>{t('settings.registration')}</h2>
        <RequestError error={error} onRetry={() => mutate()} />
        {isLoading ? <Spin tip={t('common.loading')} /> : null}
        {data ? (
          <div className={styles.form}>
            <RequestError error={saveError} />
            <Form
              form={form}
              key={String(data.allowRegistration)}
              id="registration-settings-form"
              layout="vertical"
              initialValues={data}
              onSubmit={saveSettings}
              disabled={isSubmitting}
            >
              <Form.Item
                label={t('settings.allowRegistration')}
                field="allowRegistration"
                triggerPropName="checked"
                rules={getFieldRules(registrationSettingsSchema.shape.allowRegistration)}
              >
                <Switch
                  checkedText={t('common.on')}
                  uncheckedText={t('common.off')}
                  aria-label={t('settings.allowRegistration')}
                />
              </Form.Item>
              <Button type="primary" htmlType="submit" loading={isSubmitting}>
                {t('settings.save')}
              </Button>
            </Form>
          </div>
        ) : null}
      </section>
    </AdminLayout>
  );
}
