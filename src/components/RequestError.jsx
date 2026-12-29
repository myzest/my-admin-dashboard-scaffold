import { useTranslations } from 'use-intl';
import { Alert, Button } from '@arco-design/web-react';
import styles from '@/styles/workspace.module.css';

export default function RequestError({ error, onRetry }) {
  const t = useTranslations();
  if (!error) return null;
  const messageKey = error.code === 'UNAUTHENTICATED' ? 'auth.expired' : error.messageKey;

  return (
    <Alert
      type="error"
      content={messageKey ? t(messageKey) : error.message}
      action={
        onRetry ? (
          <Button size="small" onClick={onRetry}>
            {t('common.retry')}
          </Button>
        ) : undefined
      }
      role="alert"
      className={styles.error}
    />
  );
}
