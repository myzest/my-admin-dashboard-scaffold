import { useTranslations } from 'use-intl';
import { Popover } from '@arco-design/web-react';
import styles from './ExpandableText.module.css';

export default function ExpandableText({ children }) {
  const t = useTranslations();
  if (children === null || children === undefined || children === '') return '—';
  return (
    <Popover
      title={t('common.fullText')}
      trigger="click"
      triggerProps={{ containerScrollToClose: true, escToClose: true }}
      content={<div className={styles.content}>{children}</div>}
    >
      <button
        type="button"
        className={styles.trigger}
        title={t('common.viewFullText')}
        // Safari does not focus buttons on click; focus lets Arco receive Escape.
        onClick={(event) => event.currentTarget.focus({ preventScroll: true })}
      >
        {children}
      </button>
    </Popover>
  );
}
