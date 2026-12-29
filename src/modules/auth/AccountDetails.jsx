import { useTranslations } from 'use-intl';
import { Descriptions } from '@arco-design/web-react';
import styles from '@/styles/workspace.module.css';

export default function AccountDetails({ user, roleLabel }) {
  const t = useTranslations();
  return (
    <section className={styles.panel} aria-label={t('auth.accountInfo')}>
      <Descriptions
        className={styles.accountDetails}
        column={1}
        data={[
          { label: t('common.username'), value: user.username },
          { label: t('common.displayName'), value: user.displayName },
          { label: t('auth.role'), value: roleLabel },
        ]}
      />
    </section>
  );
}
