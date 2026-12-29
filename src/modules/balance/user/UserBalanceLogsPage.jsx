import { useTranslations } from 'use-intl';
import { Button } from '@arco-design/web-react';
import { IconRefresh } from '@arco-design/web-react/icon';
import usePaginatedList from '@/lib/usePaginatedList';
import { UserLayout } from '@/modules/auth/user/client';
import PageHeader from '@/components/PageHeader';
import RequestError from '@/components/RequestError';
import BalanceLogTable from '../BalanceLogTable';
import styles from '@/styles/workspace.module.css';

export default function UserBalanceLogsPage({ user }) {
  const t = useTranslations();
  const list = usePaginatedList('/api/user/balance-logs');

  return (
    <UserLayout user={user}>
      <PageHeader title={t('navigation.balanceLogs')}>
        <Button icon={<IconRefresh />} loading={list.isValidating} onClick={list.refresh}>
          {t('common.refresh')}
        </Button>
      </PageHeader>
      <section className={`${styles.panel} ${styles.listPanel}`} aria-label={t('balance.list')}>
        <RequestError error={list.error} onRetry={list.refresh} />
        {!list.error || list.data ? <BalanceLogTable tableProps={list.tableProps} /> : null}
      </section>
    </UserLayout>
  );
}
