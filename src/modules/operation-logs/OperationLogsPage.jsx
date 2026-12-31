import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Button, Empty, Input, Select } from '@arco-design/web-react';
import { IconRefresh, IconSearch } from '@arco-design/web-react/icon';
import pickBy from 'lodash/pickBy';
import { OPERATION_LOGS_ENDPOINT } from '@/config/admin-log-endpoints';
import usePaginatedList from '@/lib/usePaginatedList';
import { AdminLayout } from '@/modules/auth/admin/client';
import AdaptiveTable from '@/components/AdaptiveTable';
import PageHeader from '@/components/PageHeader';
import ListToolbar from '@/components/ListToolbar';
import RequestError from '@/components/RequestError';
import OperationLogEntry from './OperationLogEntry';
import { OPERATION_ACTION_KEYS, OPERATION_TARGET_KEYS } from './constants';
import styles from '@/styles/workspace.module.css';
import pageStyles from './OperationLogsPage.module.css';

const initialFilters = { action: '', targetType: '', targetId: '' };
const columns = [
  {
    key: 'entry',
    bodyCellStyle: { padding: 0, borderBottom: 0 },
    render: (_, log) => <OperationLogEntry log={log} />,
  },
];

export default function OperationLogsPage({ user }) {
  const t = useTranslations();
  const [draftFilters, setDraftFilters] = useState(initialFilters);
  const [filters, setFilters] = useState(initialFilters);
  const list = usePaginatedList(OPERATION_LOGS_ENDPOINT, pickBy(filters));

  const getOptions = (keys) =>
    Object.entries(keys).map(([value, key]) => ({ value, label: t(key) }));

  function updateFilter(field, value) {
    setDraftFilters((current) => ({ ...current, [field]: value || '' }));
  }

  function filterLogs(event) {
    event.preventDefault();
    list.setPage(1);
    setFilters({ ...draftFilters, targetId: draftFilters.targetId.trim() });
  }

  function resetFilters() {
    setDraftFilters(initialFilters);
    setFilters(initialFilters);
    list.setPage(1);
  }

  return (
    <AdminLayout user={user}>
      <PageHeader title={t('navigation.operationLogs')} />
      <section
        className={`${styles.panel} ${styles.listPanel}`}
        aria-label={t('operationLogs.list')}
      >
        <ListToolbar
          activeFilterCount={Object.values(filters).filter(Boolean).length}
          actions={
            <Button icon={<IconRefresh />} loading={list.isValidating} onClick={list.refresh}>
              {t('common.refresh')}
            </Button>
          }
        >
          <form className={pageStyles.filters} onSubmit={filterLogs}>
            <Select
              aria-label={t('operationLogs.filterAction')}
              placeholder={t('operationLogs.allActions')}
              className={pageStyles.filter}
              allowClear
              options={getOptions(OPERATION_ACTION_KEYS)}
              value={draftFilters.action || undefined}
              onChange={(value) => updateFilter('action', value)}
            />
            <Select
              aria-label={t('operationLogs.filterTarget')}
              placeholder={t('operationLogs.allTargets')}
              className={pageStyles.filter}
              allowClear
              options={getOptions(OPERATION_TARGET_KEYS)}
              value={draftFilters.targetType || undefined}
              onChange={(value) => updateFilter('targetType', value)}
            />
            <Input
              aria-label={t('operationLogs.filterId')}
              placeholder={t('operationLogs.targetId')}
              className={pageStyles.filter}
              inputMode="numeric"
              allowClear
              maxLength={10}
              value={draftFilters.targetId}
              onChange={(value) => updateFilter('targetId', value)}
            />
            <Button type="primary" htmlType="submit" icon={<IconSearch />}>
              {t('common.search')}
            </Button>
            <Button onClick={resetFilters}>{t('common.reset')}</Button>
          </form>
        </ListToolbar>
        <RequestError error={list.error} onRetry={list.refresh} />
        {!list.error || list.data ? (
          <AdaptiveTable
            key={JSON.stringify(filters)}
            {...list.tableProps}
            className={pageStyles.table}
            columns={columns}
            tableLayoutFixed
            showHeader={false}
            hover={false}
            noDataElement={
              list.isLoading ? (
                t('common.loading')
              ) : (
                <Empty description={t('operationLogs.empty')} />
              )
            }
          />
        ) : null}
      </section>
    </AdminLayout>
  );
}
