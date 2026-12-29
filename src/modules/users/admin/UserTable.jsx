import { useTranslations, useLocale } from 'use-intl';
import Link from 'next/link';
import { Button, Dropdown, Empty, Menu, Space, Tag } from '@arco-design/web-react';
import AdaptiveTable from '@/components/AdaptiveTable';
import ExpandableText from '@/components/ExpandableText';
import { formatDateTime } from '@/utils/date';
import styles from '@/styles/workspace.module.css';

export default function UserTable({
  tableProps,
  hasSearch,
  onEdit,
  onDelete,
  onAdjustBalance,
  onResetPassword,
  onChangeStatus,
}) {
  const t = useTranslations();
  const locale = useLocale();
  const columns = [
    { title: 'ID', dataIndex: 'id', width: 110, fixed: 'left' },
    {
      title: t('common.username'),
      dataIndex: 'username',
      width: 160,
      fixed: 'left',
      render: (value) => <ExpandableText>{value}</ExpandableText>,
    },
    {
      title: t('common.displayName'),
      dataIndex: 'displayName',
      width: 160,
      render: (value) => <ExpandableText>{value}</ExpandableText>,
    },
    {
      title: t('common.status'),
      dataIndex: 'isEnabled',
      width: 100,
      render: (isEnabled) => (
        <Tag color={isEnabled ? 'green' : 'gray'}>
          {isEnabled ? t('common.enabled') : t('common.disabled')}
        </Tag>
      ),
    },
    {
      title: t('common.balance'),
      dataIndex: 'balance',
      width: 220,
      align: 'right',
      render: (value) => <span className={styles.amount}>{value}</span>,
    },
    {
      title: t('users.createdAt'),
      dataIndex: 'createdAt',
      width: 180,
      render: (value) => formatDateTime(value, locale),
    },
    {
      title: t('common.actions'),
      key: 'actions',
      width: locale === 'zh-CN' ? 224 : 304,
      fixed: 'right',
      render: (_, user) => (
        <Space size={0} className={styles.rowActions}>
          <Button type="text" size="small" onClick={() => onEdit(user)}>
            {t('common.edit')}
          </Button>
          <Button type="text" size="small" onClick={() => onAdjustBalance(user)}>
            {t('balance.adjust')}
          </Button>
          <Dropdown
            trigger="click"
            triggerProps={{ containerScrollToClose: true, escToClose: true }}
            droplist={
              <Menu>
                {/* Let the link handle Enter; Arco's key handler moves focus before its click. */}
                <Menu.Item
                  key="logs"
                  wrapper={Link}
                  href={`/admin/balance-logs?userId=${user.id}`}
                  onKeyDown={undefined}
                >
                  {t('users.logs')}
                </Menu.Item>
                <Menu.Item key="password" onClick={() => onResetPassword(user)}>
                  {t('users.resetPassword')}
                </Menu.Item>
                <Menu.Item key="status" onClick={() => onChangeStatus(user)}>
                  {user.isEnabled ? t('users.disable') : t('users.enable')}
                </Menu.Item>
                <Menu.Item key="delete" onClick={() => onDelete(user)}>
                  <span className={styles.danger}>{t('common.delete')}</span>
                </Menu.Item>
              </Menu>
            }
          >
            <Button
              type="text"
              size="small"
              aria-haspopup="menu"
              onClick={(event) => event.currentTarget.focus({ preventScroll: true })}
            >
              {t('common.more')}
            </Button>
          </Dropdown>
        </Space>
      ),
    },
  ];

  return (
    <AdaptiveTable
      {...tableProps}
      columns={columns}
      scroll={{ x: columns.reduce((width, column) => width + column.width, 0) }}
      noDataElement={
        tableProps.loading ? (
          t('common.loading')
        ) : (
          <Empty description={hasSearch ? t('users.noMatches') : t('users.empty')} />
        )
      }
    />
  );
}
