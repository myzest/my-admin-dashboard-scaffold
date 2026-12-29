import { useTranslations } from 'use-intl';
import Link from 'next/link';
import { Button, Descriptions } from '@arco-design/web-react';
import { IconRefresh } from '@arco-design/web-react/icon';
import useSWR from 'swr';
import { UserLayout } from '@/modules/auth/user/client';
import PageHeader from '@/components/PageHeader';
import RequestError from '@/components/RequestError';
import styles from '@/styles/workspace.module.css';
import dashboardStyles from './DashboardPage.module.css';

export default function DashboardPage({ user }) {
  const t = useTranslations();
  const { data, error, isValidating, mutate } = useSWR('/api/user/me', { fallbackData: { user } });
  const account = data.user;

  function refreshAccount() {
    return mutate();
  }

  return (
    <UserLayout user={account}>
      <PageHeader title={t('navigation.dashboard')}>
        <Button icon={<IconRefresh />} loading={isValidating} onClick={refreshAccount}>
          {t('common.refresh')}
        </Button>
      </PageHeader>
      <RequestError error={error} onRetry={refreshAccount} />
      <section className={styles.panel} aria-label={t('balance.myBalance')}>
        <h2>{t('balance.myBalance')}</h2>
        <p className={dashboardStyles.balance}>{account.balance}</p>
        <Link href="/user/balance-logs" className={styles.link}>
          {t('balance.viewHistory')}
        </Link>
      </section>
      <section className={styles.panel} aria-label={t('balance.myAccount')}>
        <h2>{t('balance.myAccount')}</h2>
        <Descriptions
          className={styles.accountDetails}
          column={1}
          data={[
            { label: t('common.username'), value: account.username },
            { label: t('common.displayName'), value: account.displayName },
          ]}
        />
        <Link href="/user/profile" className={styles.link}>
          {t('balance.manageProfile')}
        </Link>
      </section>
    </UserLayout>
  );
}
