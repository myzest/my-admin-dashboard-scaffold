import { useTranslations } from 'use-intl';
import { useId, useState } from 'react';
import { Alert, Form, Input, Select } from '@arco-design/web-react';
import { v4 as createOperationId } from 'uuid';
import { useAuthRequest } from '@/modules/auth/client';
import RequestError from '@/components/RequestError';
import ResponsiveModal from '@/components/ResponsiveModal';
import useFormErrors from '@/components/useFormErrors';
import { balanceChangeSchema } from '@/modules/users/client';
import { getFieldRules } from '@/components/field-rules';
import useSubmit from '@/lib/useSubmit';
import styles from '@/styles/workspace.module.css';
import {
  createPendingBalanceAdjustment,
  deletePendingBalanceAdjustment,
  getPendingBalanceAdjustment,
} from '../balance-adjustment-storage';

function getStoredAdjustment(operatorId, userId) {
  try {
    return { pending: getPendingBalanceAdjustment(operatorId, userId), error: null };
  } catch (error) {
    return { pending: null, error };
  }
}

export default function BalanceAdjustmentModal({ operatorId, user, onCancel, onSuccess }) {
  const t = useTranslations();
  const formId = useId();
  const [storedAdjustment, setStoredAdjustment] = useState(() =>
    getStoredAdjustment(operatorId, user.id),
  );
  const { isSubmitting, error, createSubmitHandler } = useSubmit();
  const form = useFormErrors(error);
  const request = useAuthRequest();
  const pendingAdjustment = storedAdjustment.pending;

  function clearPendingAdjustment() {
    deletePendingBalanceAdjustment(operatorId, user.id);
    setStoredAdjustment({ pending: null, error: null });
  }

  const adjustBalance = createSubmitHandler(async (values) => {
    if (storedAdjustment.error) return;
    const adjustment = pendingAdjustment || {
      operationId: createOperationId(),
      payload: { ...values, amount: values.amount.trim(), reason: values.reason.trim() },
    };
    if (!pendingAdjustment) {
      createPendingBalanceAdjustment(operatorId, user.id, adjustment);
      setStoredAdjustment({ pending: adjustment, error: null });
    }

    try {
      await request(`/api/admin/users/${user.id}/balance`, {
        method: 'POST',
        body: { ...adjustment.payload, operationId: adjustment.operationId },
      });
    } catch (requestError) {
      if (
        [
          'VALIDATION_ERROR',
          'INVALID_AMOUNT',
          'INSUFFICIENT_BALANCE',
          'BALANCE_LIMIT_EXCEEDED',
        ].includes(requestError.code)
      ) {
        clearPendingAdjustment();
      }
      throw requestError;
    }
    clearPendingAdjustment();
    await onSuccess();
  });

  return (
    <ResponsiveModal
      visible
      title={t('balance.adjust')}
      confirmLoading={isSubmitting}
      okText={pendingAdjustment ? t('balance.retry') : t('balance.confirm')}
      okButtonProps={
        pendingAdjustment
          ? undefined
          : { htmlType: 'submit', form: formId, disabled: Boolean(storedAdjustment.error) }
      }
      onOk={pendingAdjustment ? () => adjustBalance(pendingAdjustment.payload) : undefined}
      onCancel={onCancel}
    >
      <p className={styles.description}>
        {t('balance.current', { username: user.username, balance: user.balance })}
      </p>
      <RequestError
        error={storedAdjustment.error || error}
        onRetry={
          storedAdjustment.error
            ? () => setStoredAdjustment(getStoredAdjustment(operatorId, user.id))
            : undefined
        }
      />
      {pendingAdjustment ? (
        <Alert type="info" content={t('balance.pending')} className={styles.error} />
      ) : null}
      <Form
        form={form}
        key={storedAdjustment.error ? 'storage-error' : 'ready'}
        id={formId}
        layout="vertical"
        initialValues={
          pendingAdjustment?.payload || { direction: 'increase', amount: '', reason: '' }
        }
        onSubmit={adjustBalance}
        disabled={isSubmitting || Boolean(pendingAdjustment) || Boolean(storedAdjustment.error)}
      >
        <Form.Item
          label={t('balance.direction')}
          field="direction"
          rules={getFieldRules(balanceChangeSchema.shape.direction)}
        >
          <Select
            options={[
              { label: t('balance.increase'), value: 'increase' },
              { label: t('balance.decrease'), value: 'decrease' },
            ]}
          />
        </Form.Item>
        <Form.Item
          label={t('balance.amount')}
          field="amount"
          extra={t('balance.amountHint')}
          rules={getFieldRules(balanceChangeSchema.shape.amount)}
        >
          <Input inputMode="decimal" placeholder={t('balance.amountExample')} autoComplete="off" />
        </Form.Item>
        <Form.Item
          label={t('balance.reason')}
          field="reason"
          rules={getFieldRules(balanceChangeSchema.shape.reason)}
        >
          <Input.TextArea
            placeholder={t('balance.reasonHint')}
            maxLength={500}
            showWordLimit
            autoSize={{ minRows: 3, maxRows: 6 }}
          />
        </Form.Item>
      </Form>
    </ResponsiveModal>
  );
}
