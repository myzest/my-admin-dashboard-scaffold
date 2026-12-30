import { useTranslations } from 'use-intl';
import { useState } from 'react';
import { useRouter } from 'next/router';
import { Button, Input } from '@arco-design/web-react';
import { IconRefresh } from '@arco-design/web-react/icon';
import { BALANCE_LOGS_ENDPOINT } from '@/config/admin-log-endpoints';
import usePaginatedList from '@/lib/usePaginatedList';
import { AdminLayout } from '@/modules/auth/admin/client';
import PageHeader from '@/components/PageHeader';
import ExpandableText from '@/components/ExpandableText';
import ListToolbar from '@/components/ListToolbar';
import RequestError from '@/components/RequestError';
import BalanceLogTable from '../BalanceLogTable';
import styles from '@/styles/workspace.module.css';

export default function AdminBalanceLogsPage({ user }) {
  const t = useTranslations();
  const userColumn = {
    title: t('common.user'),
    dataIndex: 'username',
    width: 150,
    render: (value) => <ExpandableText>{value}</ExpandableText>,
  };
  const router = useRouter();
  const activeUserId = typeof router.query.userId === 'string' ? router.query.userId : '';
  const [previousUserId, setPreviousUserId] = useState(activeUserId);
  const [userId, setUserId] = useState(activeUserId);
  const list = usePaginatedList(
    BALANCE_LOGS_ENDPOINT,
    activeUserId ? { userId: activeUserId } : {},
  );

  // Sync URL filters without remounting the toolbar and losing its open state.
  if (previousUserId !== activeUserId) {
    setPreviousUserId(activeUserId);
    setUserId(activeUserId);
    list.setPage(1);
  }

  async function filterLogs(event) {
    event.preventDefault();
    list.setPage(1);
    const value = userId.trim();
    await router.replace({
      pathname: '/admin/balance-logs',
      query: value ? { userId: value } : {},
    });
  }

  return (
    <AdminLayout user={user}>
      <PageHeader title={t('navigation.balanceLogs')} />
      <section className={`${styles.panel} ${styles.listPanel}`} aria-label={t('balance.list')}>
        <ListToolbar
          activeFilterCount={Number(Boolean(activeUserId))}
          actions={
            <Button icon={<IconRefresh />} loading={list.isValidating} onClick={list.refresh}>
              {t('common.refresh')}
            </Button>
          }
        >
          <form className={styles.search} onSubmit={filterLogs}>
            <Input
              aria-label={t('balance.filter')}
              placeholder={t('balance.filterHint')}
              inputMode="numeric"
              allowClear
              value={userId}
              onChange={setUserId}
            />
            <Button htmlType="submit">{t('common.search')}</Button>
          </form>
        </ListToolbar>
        <RequestError error={list.error} onRetry={list.refresh} />
        {!list.error || list.data ? (
          <BalanceLogTable tableProps={list.tableProps} userColumn={userColumn} />
        ) : null}
      </section>
    </AdminLayout>
  );
}
