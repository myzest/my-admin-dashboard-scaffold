import { useId, useState } from 'react';
import { Alert, Form, Input, Select } from '@arco-design/web-react';
import { v4 as createOperationId } from 'uuid';
import { useAuthRequest } from '@/modules/auth/client';
import RequestError from '@/components/RequestError';
import ResponsiveModal from '@/components/ResponsiveModal';
import useFormErrors from '@/components/useFormErrors';
import { balanceChangeSchema } from '@/modules/users/client';
import { createFieldRules } from '@/lib/validation';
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
      title="调整余额"
      confirmLoading={isSubmitting}
      okText={pendingAdjustment ? '重试本次调整' : '确认调整'}
      okButtonProps={
        pendingAdjustment
          ? undefined
          : { htmlType: 'submit', form: formId, disabled: Boolean(storedAdjustment.error) }
      }
      onOk={pendingAdjustment ? () => adjustBalance(pendingAdjustment.payload) : undefined}
      onCancel={onCancel}
    >
      <p className={styles.description}>
        {user.username} · 当前余额 {user.balance}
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
        <Alert
          type="info"
          content="本次调整尚待确认，内容已锁定。可重试确认；关闭或刷新后重新打开会继续本次调整。"
          className={styles.error}
        />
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
          label="调整方向"
          field="direction"
          rules={createFieldRules(balanceChangeSchema.shape.direction)}
        >
          <Select
            options={[
              { label: '增加', value: 'increase' },
              { label: '扣减', value: 'decrease' },
            ]}
          />
        </Form.Item>
        <Form.Item
          label="金额"
          field="amount"
          extra="输入大于 0 的金额，最多支持四位小数。"
          rules={createFieldRules(balanceChangeSchema.shape.amount)}
        >
          <Input inputMode="decimal" placeholder="例如：10.0000" autoComplete="off" />
        </Form.Item>
        <Form.Item
          label="原因"
          field="reason"
          rules={createFieldRules(balanceChangeSchema.shape.reason)}
        >
          <Input.TextArea
            placeholder="说明本次余额调整的原因"
            maxLength={500}
            showWordLimit
            autoSize={{ minRows: 3, maxRows: 6 }}
          />
        </Form.Item>
      </Form>
    </ResponsiveModal>
  );
}
