import { useTranslations, useLocale } from 'use-intl';
import { Empty } from '@arco-design/web-react';
import AdaptiveTable from '@/components/AdaptiveTable';
import ExpandableText from '@/components/ExpandableText';
import { formatDateTime } from '@/utils/date';
import styles from '@/styles/workspace.module.css';

export default function BalanceLogTable({ tableProps, userColumn }) {
  const t = useTranslations();
  const locale = useLocale();
  const columns = [
    {
      title: t('common.time'),
      dataIndex: 'createdAt',
      width: 180,
      fixed: 'left',
      render: (value) => formatDateTime(value, locale),
    },
    ...(userColumn ? [userColumn] : []),
    {
      title: t('balance.change'),
      dataIndex: 'changeAmount',
      width: 220,
      align: 'right',
      render: (value) => (
        <span className={styles.amount}>{value.startsWith('-') ? value : `+${value}`}</span>
      ),
    },
    {
      title: t('balance.before'),
      dataIndex: 'balanceBefore',
      width: 220,
      align: 'right',
      render: (value) => <span className={styles.amount}>{value}</span>,
    },
    {
      title: t('balance.after'),
      dataIndex: 'balanceAfter',
      width: 220,
      align: 'right',
      render: (value) => <span className={styles.amount}>{value}</span>,
    },
    {
      title: t('balance.reason'),
      dataIndex: 'reason',
      width: 240,
      render: (value) => <ExpandableText>{value}</ExpandableText>,
    },
    {
      title: t('common.operator'),
      dataIndex: 'operatorUsername',
      width: 150,
      render: (value) => <ExpandableText>{value}</ExpandableText>,
    },
  ];

  return (
    <AdaptiveTable
      {...tableProps}
      columns={columns}
      scroll={{ x: columns.reduce((width, column) => width + column.width, 0) }}
      noDataElement={
        tableProps.loading ? t('common.loading') : <Empty description={t('balance.empty')} />
      }
    />
  );
}
