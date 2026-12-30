import { useTranslations } from 'use-intl';
import { useState } from 'react';
import { Button, Input, Message } from '@arco-design/web-react';
import { IconPlus, IconRefresh, IconSearch } from '@arco-design/web-react/icon';
import { OPERATION_LOGS_ENDPOINT } from '@/config/admin-log-endpoints';
import useListCache from '@/lib/useListCache';
import usePaginatedList from '@/lib/usePaginatedList';
import useSubmit from '@/lib/useSubmit';
import { useAuthRequest } from '@/modules/auth/client';
import { AdminLayout } from '@/modules/auth/admin/client';
import ResponsiveModal from '@/components/ResponsiveModal';
import PageHeader from '@/components/PageHeader';
import ListToolbar from '@/components/ListToolbar';
import RequestError from '@/components/RequestError';
import CategoryFormModal from './CategoryFormModal';
import CategoryTable from './CategoryTable';
import styles from '@/styles/workspace.module.css';

export default function CategoriesPage({ user }) {
  const t = useTranslations();
  const [message, messageHolder] = Message.useMessage();
  const [keyword, setKeyword] = useState('');
  const [search, setSearch] = useState('');
  const [editor, setEditor] = useState(null);
  const [deletingCategory, setDeletingCategory] = useState(null);
  const { isSubmitting, error, clearError, createSubmitHandler } = useSubmit();
  const request = useAuthRequest();
  const list = usePaginatedList('/api/admin/categories', { search });
  const operationLogs = useListCache(OPERATION_LOGS_ENDPOINT);

  function openEditor(category = null) {
    clearError();
    setEditor({ category });
  }

  function openDelete(category) {
    clearError();
    setDeletingCategory(category);
  }

  const saveCategory = createSubmitHandler(async (values) => {
    const category = editor.category;
    await request(category ? `/api/admin/categories/${category.id}` : '/api/admin/categories', {
      method: category ? 'PUT' : 'POST',
      body: values,
    });
    await operationLogs.clear();
    setEditor(null);
    message.success(category ? t('categories.updated') : t('categories.created'));
    await list.refresh();
  });

  const deleteCategory = createSubmitHandler(async () => {
    await request(`/api/admin/categories/${deletingCategory.id}`, { method: 'DELETE' });
    await operationLogs.clear();
    setDeletingCategory(null);
    message.success(t('categories.deleted'));
    await list.refresh();
  });

  function searchCategories(event) {
    event.preventDefault();
    list.setPage(1);
    setSearch(keyword.trim());
  }

  return (
    <AdminLayout user={user}>
      {messageHolder}
      <PageHeader title={t('categories.title')}>
        <Button type="primary" icon={<IconPlus />} onClick={() => openEditor()}>
          {t('categories.add')}
        </Button>
      </PageHeader>

      <section className={`${styles.panel} ${styles.listPanel}`} aria-label={t('categories.list')}>
        <ListToolbar
          activeFilterCount={Number(Boolean(search))}
          actions={
            <Button icon={<IconRefresh />} loading={list.isValidating} onClick={list.refresh}>
              {t('common.refresh')}
            </Button>
          }
        >
          <form onSubmit={searchCategories} className={styles.search}>
            <Input
              aria-label={t('categories.search')}
              placeholder={t('categories.search')}
              prefix={<IconSearch />}
              allowClear
              maxLength={64}
              value={keyword}
              onChange={setKeyword}
            />
            <Button htmlType="submit">{t('common.search')}</Button>
          </form>
        </ListToolbar>

        <RequestError error={list.error} onRetry={list.refresh} />
        {!list.error || list.data ? (
          <CategoryTable
            tableProps={list.tableProps}
            hasSearch={Boolean(search)}
            onEdit={openEditor}
            onDelete={openDelete}
          />
        ) : null}
      </section>

      {editor ? (
        <CategoryFormModal
          category={editor.category}
          isSaving={isSubmitting}
          error={error}
          onSubmit={saveCategory}
          onCancel={() => setEditor(null)}
        />
      ) : null}

      <ResponsiveModal
        title={t('categories.delete')}
        visible={Boolean(deletingCategory)}
        unmountOnExit
        confirmLoading={isSubmitting}
        okText={t('common.confirmDelete')}
        okButtonProps={{ status: 'danger' }}
        onOk={deleteCategory}
        onCancel={() => setDeletingCategory(null)}
      >
        <p className={styles.description}>
          {t('categories.deletePrompt', { name: deletingCategory?.name })}
        </p>
        <RequestError error={error} />
      </ResponsiveModal>
    </AdminLayout>
  );
}
