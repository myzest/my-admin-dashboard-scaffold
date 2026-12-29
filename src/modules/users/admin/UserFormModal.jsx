import { useTranslations } from 'use-intl';
import { useId } from 'react';
import { Form } from '@arco-design/web-react';
import ResponsiveModal from '@/components/ResponsiveModal';
import pick from 'lodash/pick';
import { AccountFields } from '@/modules/auth/client';
import RequestError from '@/components/RequestError';
import useFormErrors from '@/components/useFormErrors';

export default function UserFormModal({ user, isSaving, error, onSubmit, onCancel }) {
  const t = useTranslations();
  const formId = useId();
  const form = useFormErrors(error);

  return (
    <ResponsiveModal
      visible
      title={user ? t('users.edit') : t('users.add')}
      okText={user ? t('common.saveChanges') : t('users.create')}
      confirmLoading={isSaving}
      okButtonProps={{ htmlType: 'submit', form: formId }}
      onCancel={onCancel}
    >
      <RequestError error={error} />
      <Form
        form={form}
        id={formId}
        layout="vertical"
        initialValues={
          user ? pick(user, ['username', 'displayName']) : { username: '', displayName: '' }
        }
        onSubmit={onSubmit}
        disabled={isSaving}
      >
        <AccountFields includePassword={!user} />
      </Form>
    </ResponsiveModal>
  );
}
