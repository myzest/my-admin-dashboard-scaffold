import { Empty } from '@arco-design/web-react';
import AdaptiveTable from '@/components/AdaptiveTable';
import ExpandableText from '@/components/ExpandableText';
import { formatDateTime } from '@/utils/date';
import styles from '@/styles/workspace.module.css';

export const balanceLogColumns = [
  { title: '时间', dataIndex: 'createdAt', width: 180, fixed: 'left', render: formatDateTime },
  {
    title: '变动金额',
    dataIndex: 'changeAmount',
    width: 220,
    align: 'right',
    render: (value) => (
      <span className={styles.amount}>{value.startsWith('-') ? value : `+${value}`}</span>
    ),
  },
  {
    title: '变动前余额',
    dataIndex: 'balanceBefore',
    width: 220,
    align: 'right',
    render: (value) => <span className={styles.amount}>{value}</span>,
  },
  {
    title: '变动后余额',
    dataIndex: 'balanceAfter',
    width: 220,
    align: 'right',
    render: (value) => <span className={styles.amount}>{value}</span>,
  },
  {
    title: '原因',
    dataIndex: 'reason',
    width: 240,
    render: (value) => <ExpandableText>{value}</ExpandableText>,
  },
  {
    title: '操作人',
    dataIndex: 'operatorUsername',
    width: 150,
    render: (value) => <ExpandableText>{value}</ExpandableText>,
  },
];

export default function BalanceLogTable({ tableProps, columns = balanceLogColumns }) {
  return (
    <AdaptiveTable
      {...tableProps}
      columns={columns}
      scroll={{ x: columns.reduce((width, column) => width + column.width, 0) }}
      noDataElement={tableProps.loading ? '正在加载…' : <Empty description="暂无余额变动记录。" />}
    />
  );
}
