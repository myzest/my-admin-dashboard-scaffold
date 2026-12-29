import { useTranslations } from 'use-intl';
import { useId } from 'react';
import { Alert, Form, Input, Switch } from '@arco-design/web-react';
import ResponsiveModal from '@/components/ResponsiveModal';
import pick from 'lodash/pick';
import useFormErrors from '@/components/useFormErrors';
import { getFieldRules } from '@/components/field-rules';
import { categorySchema } from './schema';
import styles from '@/styles/workspace.module.css';

export default function CategoryFormModal({ category, isSaving, error, onSubmit, onCancel }) {
  const t = useTranslations();
  const formId = useId();
  const form = useFormErrors(error);
  const initialValues = category
    ? pick(category, ['name', 'description', 'isEnabled'])
    : { name: '', description: '', isEnabled: true };

  return (
    <ResponsiveModal
      visible
      title={category ? t('categories.edit') : t('categories.add')}
      okText={category ? t('common.saveChanges') : t('categories.create')}
      confirmLoading={isSaving}
      okButtonProps={{ htmlType: 'submit', form: formId }}
      onCancel={onCancel}
    >
      {error ? (
        <Alert type="error" content={error.message} role="alert" className={styles.error} />
      ) : null}
      <Form
        form={form}
        id={formId}
        layout="vertical"
        initialValues={initialValues}
        onSubmit={onSubmit}
        disabled={isSaving}
      >
        <Form.Item
          label={t('categories.name')}
          field="name"
          rules={getFieldRules(categorySchema.shape.name)}
        >
          <Input placeholder={t('categories.example')} maxLength={64} autoComplete="off" />
        </Form.Item>
        <Form.Item
          label={t('categories.description')}
          field="description"
          rules={getFieldRules(categorySchema.shape.description)}
        >
          <Input.TextArea
            placeholder={t('categories.descriptionHint')}
            maxLength={500}
            showWordLimit
            autoSize={{ minRows: 3, maxRows: 6 }}
          />
        </Form.Item>
        <Form.Item
          label={t('categories.enabled')}
          field="isEnabled"
          triggerPropName="checked"
          rules={getFieldRules(categorySchema.shape.isEnabled)}
        >
          <Switch
            checkedText={t('common.on')}
            uncheckedText={t('common.off')}
            aria-label={t('categories.enable')}
          />
        </Form.Item>
      </Form>
    </ResponsiveModal>
  );
}
