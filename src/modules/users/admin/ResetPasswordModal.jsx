import { useId } from 'react';
import { Form } from '@arco-design/web-react';
import ResponsiveModal from '@/components/ResponsiveModal';
import { NewPasswordField, useAuthRequest } from '@/modules/auth/client';
import RequestError from '@/components/RequestError';
import useFormErrors from '@/components/useFormErrors';
import useSubmit from '@/lib/useSubmit';
import styles from '@/styles/workspace.module.css';

export default function ResetPasswordModal({ user, onCancel, onSuccess }) {
  const formId = useId();
  const { isSubmitting, error, createSubmitHandler } = useSubmit();
  const form = useFormErrors(error);
  const request = useAuthRequest();

  const resetPassword = createSubmitHandler(async (values) => {
    await request(`/api/admin/users/${user.id}/password`, { method: 'POST', body: values });
    onSuccess();
  });

  return (
    <ResponsiveModal
      visible
      title="重置密码"
      okText="确认重置"
      confirmLoading={isSubmitting}
      okButtonProps={{ htmlType: 'submit', form: formId }}
      onCancel={onCancel}
    >
      <p className={styles.description}>
        为“{user.username}”设置新密码。重置后，该用户所有设备上的登录会话都会失效。
      </p>
      <RequestError error={error} />
      <Form
        form={form}
        id={formId}
        layout="vertical"
        onSubmit={resetPassword}
        disabled={isSubmitting}
      >
        <NewPasswordField field="newPassword" label="新密码" />
      </Form>
    </ResponsiveModal>
  );
}
