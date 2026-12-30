import { useTranslations } from 'use-intl';
import { useId } from 'react';
import { Form } from '@arco-design/web-react';
import ResponsiveModal from '@/components/ResponsiveModal';
import { NewPasswordField, useAuthRequest } from '@/modules/auth/client';
import RequestError from '@/components/RequestError';
import useFormErrors from '@/components/useFormErrors';
import useSubmit from '@/lib/useSubmit';
import styles from '@/styles/workspace.module.css';

export default function ResetPasswordModal({ user, onCancel, onSuccess }) {
  const t = useTranslations();
  const formId = useId();
  const { isSubmitting, error, createSubmitHandler } = useSubmit();
  const form = useFormErrors(error);
  const request = useAuthRequest();

  const resetPassword = createSubmitHandler(async (values) => {
    await request(`/api/admin/users/${user.id}/password`, { method: 'POST', body: values });
    await onSuccess();
  });

  return (
    <ResponsiveModal
      visible
      title={t('users.resetPassword')}
      okText={t('users.confirmReset')}
      confirmLoading={isSubmitting}
      okButtonProps={{ htmlType: 'submit', form: formId }}
      onCancel={onCancel}
    >
      <p className={styles.description}>{t('users.resetPrompt', { username: user.username })}</p>
      <RequestError error={error} />
      <Form
        form={form}
        id={formId}
        layout="vertical"
        onSubmit={resetPassword}
        disabled={isSubmitting}
      >
        <NewPasswordField field="newPassword" label={t('auth.newPassword')} />
      </Form>
    </ResponsiveModal>
  );
}
