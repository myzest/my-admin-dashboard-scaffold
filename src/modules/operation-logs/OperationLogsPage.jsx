import { useTranslations, useLocale } from 'use-intl';
import { useState } from 'react';
import { Button, Empty, Input, Select } from '@arco-design/web-react';
import AdaptiveTable from '@/components/AdaptiveTable';
import ExpandableText from '@/components/ExpandableText';
import { IconRefresh } from '@arco-design/web-react/icon';
import pickBy from 'lodash/pickBy';
import { OPERATION_LOGS_ENDPOINT } from '@/config/admin-log-endpoints';
import usePaginatedList from '@/lib/usePaginatedList';
import { AdminLayout } from '@/modules/auth/admin/client';
import PageHeader from '@/components/PageHeader';
import ListToolbar from '@/components/ListToolbar';
import RequestError from '@/components/RequestError';
import { formatDateTime } from '@/utils/date';
import { OPERATION_ACTION_KEYS, OPERATION_FIELD_KEYS, OPERATION_TARGET_KEYS } from './constants';
import styles from '@/styles/workspace.module.css';
import pageStyles from './OperationLogsPage.module.css';

const initialFilters = { action: '', targetType: '', targetId: '' };

export default function OperationLogsPage({ user }) {
  const t = useTranslations();
  const locale = useLocale();

  const getOptions = (keys) =>
    Object.entries(keys).map(([value, key]) => ({ value, label: t(key) }));

  function formatChangeValue(value) {
    if (value === null || value === '') return '—';
    if (typeof value === 'boolean') return value ? t('common.yes') : t('common.no');
    return String(value);
  }

  const columns = [
    {
      title: t('common.time'),
      dataIndex: 'createdAt',
      width: 180,
      fixed: 'left',
      render: (value) => formatDateTime(value, locale),
    },
    {
      title: t('common.operator'),
      dataIndex: 'operatorUsername',
      width: 150,
      render: (value) => <ExpandableText>{value}</ExpandableText>,
    },
    {
      title: t('operationLogs.action'),
      dataIndex: 'action',
      width: 150,
      render: (action) => t(OPERATION_ACTION_KEYS[action]),
    },
    {
      title: t('operationLogs.target'),
      width: 160,
      render: (_, record) =>
        record.action === 'USER_DELETED'
          ? t('operationLogs.deletedUser')
          : `${t(OPERATION_TARGET_KEYS[record.targetType])} #${record.targetId}`,
    },
    {
      title: t('operationLogs.summary'),
      dataIndex: 'changes',
      width: 420,
      render: (changes, record) => {
        const fields = Object.entries(changes);
        if (!fields.length) {
          return record.action === 'USER_DELETED' ? t('operationLogs.cleared') : '—';
        }
        return fields.map(([field, { before, after }]) => (
          <ExpandableText key={field}>
            {t('operationLogs.change', {
              field: t(OPERATION_FIELD_KEYS[field]),
              before: formatChangeValue(before),
              after: formatChangeValue(after),
            })}
          </ExpandableText>
        ));
      },
    },
  ];

  const [draftFilters, setDraftFilters] = useState(initialFilters);
  const [filters, setFilters] = useState(initialFilters);
  const list = usePaginatedList(OPERATION_LOGS_ENDPOINT, pickBy(filters));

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
            <Button htmlType="submit">{t('common.search')}</Button>
            <Button onClick={resetFilters}>{t('common.reset')}</Button>
          </form>
        </ListToolbar>
        <RequestError error={list.error} onRetry={list.refresh} />
        {!list.error || list.data ? (
          <AdaptiveTable
            {...list.tableProps}
            columns={columns}
            tableLayoutFixed
            scroll={{ x: columns.reduce((width, column) => width + column.width, 0) }}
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
