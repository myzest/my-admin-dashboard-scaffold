import { useLocale, useTranslations } from 'use-intl';
import { Avatar } from '@arco-design/web-react';
import {
  IconArrowRight,
  IconCheckCircle,
  IconClockCircle,
  IconDelete,
  IconEdit,
  IconLock,
  IconPlusCircle,
  IconSettings,
  IconStop,
  IconUserAdd,
} from '@arco-design/web-react/icon';
import { formatDateTime } from '@/utils/date';
import { OPERATION_ACTION_KEYS, OPERATION_FIELD_KEYS, OPERATION_TARGET_KEYS } from './constants';
import styles from './OperationLogEntry.module.css';

const actions = {
  USER_CREATED: { Icon: IconUserAdd, tone: styles.positive, snapshot: 'after' },
  USER_UPDATED: { Icon: IconEdit, tone: styles.edit },
  USER_ENABLED: { Icon: IconCheckCircle, tone: styles.positive },
  USER_DISABLED: { Icon: IconStop, tone: styles.warning },
  USER_PASSWORD_RESET: { Icon: IconLock, tone: styles.warning },
  USER_DELETED: { Icon: IconDelete, tone: styles.danger },
  CATEGORY_CREATED: { Icon: IconPlusCircle, tone: styles.positive, snapshot: 'after' },
  CATEGORY_UPDATED: { Icon: IconEdit, tone: styles.edit },
  CATEGORY_DELETED: { Icon: IconDelete, tone: styles.danger, snapshot: 'before' },
  REGISTRATION_UPDATED: { Icon: IconSettings, tone: styles.settings },
};

function hasValue(value) {
  return value !== null && value !== '';
}

function LogChanges({ changes, snapshot }) {
  const t = useTranslations();
  const fields = Object.keys(OPERATION_FIELD_KEYS).filter((field) => {
    const change = changes[field];
    return change && (hasValue(change.before) || hasValue(change.after));
  });
  if (!fields.length) return null;

  function renderValue(field, value) {
    if (typeof value !== 'boolean') return value;
    const label =
      field === 'allowRegistration'
        ? t(value ? 'operationLogs.on' : 'operationLogs.off')
        : t(value ? 'common.enabled' : 'common.disabled');
    return (
      <span className={`${styles.status} ${value ? styles.positive : styles.warning}`}>
        {label}
      </span>
    );
  }

  if (snapshot) {
    return (
      <dl className={styles.snapshot}>
        {fields.map((field) => (
          <div key={field} data-field={field}>
            <dt>{t(OPERATION_FIELD_KEYS[field])}</dt>
            <dd>{renderValue(field, changes[field][snapshot])}</dd>
          </div>
        ))}
      </dl>
    );
  }

  const beforeLabel = t('operationLogs.before');
  const afterLabel = t('operationLogs.after');
  return (
    <div className={styles.changes}>
      <div className={styles.labels} aria-hidden>
        <span>{t('operationLogs.field')}</span>
        <span>{beforeLabel}</span>
        <span className={styles.after}>{afterLabel}</span>
      </div>
      {fields.map((field) => {
        const { before, after } = changes[field];
        return (
          <div className={styles.row} key={field} data-field={field}>
            <span className={styles.field}>{t(OPERATION_FIELD_KEYS[field])}</span>
            <span className={styles.before} role="group" aria-label={beforeLabel}>
              {hasValue(before) ? renderValue(field, before) : '—'}
            </span>
            <IconArrowRight className={styles.arrow} aria-hidden />
            <span className={styles.after} role="group" aria-label={afterLabel}>
              {hasValue(after) ? renderValue(field, after) : t('operationLogs.cleared')}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function OperationLogEntry({ log }) {
  const t = useTranslations();
  const locale = useLocale();
  const { Icon, tone, snapshot } = actions[log.action];
  const target =
    log.action === 'USER_DELETED'
      ? t('operationLogs.deletedUser')
      : `${t(OPERATION_TARGET_KEYS[log.targetType])} #${log.targetId}`;

  return (
    <article className={styles.entry}>
      <header className={styles.header}>
        <span className={`${styles.icon} ${tone}`} aria-hidden>
          <Icon />
        </span>
        <div className={styles.title}>
          <h2>{t(OPERATION_ACTION_KEYS[log.action])}</h2>
          <span className={styles.target}>{target}</span>
        </div>
        <div className={styles.meta}>
          <span className={styles.operator}>
            <Avatar size={22} className={styles.avatar} aria-hidden>
              {log.operatorUsername.slice(0, 1).toUpperCase()}
            </Avatar>
            {log.operatorUsername}
          </span>
          <time dateTime={log.createdAt}>
            <IconClockCircle aria-hidden />
            {formatDateTime(log.createdAt, locale)}
          </time>
        </div>
      </header>
      <LogChanges changes={log.changes} snapshot={snapshot} />
    </article>
  );
}
