import { useTranslations, useLocale } from 'use-intl';
import { Button, Empty, Space, Tag } from '@arco-design/web-react';
import AdaptiveTable from '@/components/AdaptiveTable';
import ExpandableText from '@/components/ExpandableText';
import { formatDateTime } from '@/utils/date';

export default function CategoryTable({ tableProps, hasSearch, onEdit, onDelete }) {
  const t = useTranslations();
  const locale = useLocale();
  const columns = [
    {
      title: t('categories.name'),
      dataIndex: 'name',
      width: 200,
      fixed: 'left',
      render: (value) => <ExpandableText>{value}</ExpandableText>,
    },
    {
      title: t('categories.description'),
      dataIndex: 'description',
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
      title: t('categories.updatedAt'),
      dataIndex: 'updatedAt',
      width: 180,
      render: (value) => formatDateTime(value, locale),
    },
    {
      title: t('common.actions'),
      key: 'actions',
      width: locale === 'zh-CN' ? 144 : 224,
      fixed: 'right',
      render: (_, category) => (
        <Space size={4}>
          <Button type="text" size="small" onClick={() => onEdit(category)}>
            {t('common.edit')}
          </Button>
          <Button type="text" status="danger" size="small" onClick={() => onDelete(category)}>
            {t('common.delete')}
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <AdaptiveTable
      {...tableProps}
      columns={columns}
      scroll={{ x: 850 }}
      noDataElement={
        tableProps.loading ? (
          t('common.loading')
        ) : (
          <Empty description={hasSearch ? t('categories.noMatches') : t('categories.empty')} />
        )
      }
    />
  );
}
