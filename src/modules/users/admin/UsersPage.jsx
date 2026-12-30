import { useTranslations } from 'use-intl';
import { useState } from 'react';
import { Button, Input, Message } from '@arco-design/web-react';
import { IconPlus, IconRefresh, IconSearch } from '@arco-design/web-react/icon';
import { BALANCE_LOGS_ENDPOINT, OPERATION_LOGS_ENDPOINT } from '@/config/admin-log-endpoints';
import useListCache from '@/lib/useListCache';
import usePaginatedList from '@/lib/usePaginatedList';
import useSubmit from '@/lib/useSubmit';
import ResponsiveModal from '@/components/ResponsiveModal';
import PageHeader from '@/components/PageHeader';
import ListToolbar from '@/components/ListToolbar';
import RequestError from '@/components/RequestError';
import { useAuthRequest } from '@/modules/auth/client';
import { AdminLayout } from '@/modules/auth/admin/client';
import { BalanceAdjustmentModal } from '@/modules/balance/admin/client';
import UserFormModal from './UserFormModal';
import UserTable from './UserTable';
import ResetPasswordModal from './ResetPasswordModal';
import styles from '@/styles/workspace.module.css';

export default function UsersPage({ user }) {
  const t = useTranslations();
  const [message, messageHolder] = Message.useMessage();
  const [keyword, setKeyword] = useState('');
  const [search, setSearch] = useState('');
  const [editor, setEditor] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);
  const [balanceUser, setBalanceUser] = useState(null);
  const [resetUser, setResetUser] = useState(null);
  const [statusUser, setStatusUser] = useState(null);
  const { isSubmitting, error, clearError, createSubmitHandler } = useSubmit();
  const request = useAuthRequest();
  const balanceLogs = useListCache(BALANCE_LOGS_ENDPOINT);
  const operationLogs = useListCache(OPERATION_LOGS_ENDPOINT);
  const list = usePaginatedList('/api/admin/users', { search });

  function openEditor(account = null) {
    clearError();
    setEditor({ user: account });
  }

  const saveUser = createSubmitHandler(async (values) => {
    const account = editor.user;
    const saved = await request(account ? `/api/admin/users/${account.id}` : '/api/admin/users', {
      method: account ? 'PUT' : 'POST',
      body: values,
    });
    await operationLogs.clear();
    if (account && account.username !== saved.username) await balanceLogs.clear();
    setEditor(null);
    message.success(account ? t('users.updated') : t('users.created'));
    await list.refresh();
  });

  const deleteUser = createSubmitHandler(async () => {
    await request(`/api/admin/users/${deletingUser.id}`, { method: 'DELETE' });
    await balanceLogs.clear();
    await operationLogs.clear();
    setDeletingUser(null);
    message.success(t('users.deleted'));
    await list.refresh();
  });

  const updateStatus = createSubmitHandler(async () => {
    const isEnabled = !statusUser.isEnabled;
    await request(`/api/admin/users/${statusUser.id}/status`, {
      method: 'PUT',
      body: { isEnabled },
    });
    await operationLogs.clear();
    setStatusUser(null);
    message.success(isEnabled ? t('users.statusEnabled') : t('users.statusDisabled'));
    await list.refresh();
  });

  return (
    <AdminLayout user={user}>
      {messageHolder}
      <PageHeader title={t('navigation.users')}>
        <Button type="primary" icon={<IconPlus />} onClick={() => openEditor()}>
          {t('users.add')}
        </Button>
      </PageHeader>
      <section className={`${styles.panel} ${styles.listPanel}`} aria-label={t('users.list')}>
        <ListToolbar
          activeFilterCount={Number(Boolean(search))}
          actions={
            <Button icon={<IconRefresh />} loading={list.isValidating} onClick={list.refresh}>
              {t('common.refresh')}
            </Button>
          }
        >
          <form
            className={styles.search}
            onSubmit={(event) => {
              event.preventDefault();
              list.setPage(1);
              setSearch(keyword.trim());
            }}
          >
            <Input
              aria-label={t('users.search')}
              placeholder={t('users.search')}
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
          <UserTable
            tableProps={list.tableProps}
            hasSearch={Boolean(search)}
            onEdit={openEditor}
            onDelete={(account) => {
              clearError();
              setDeletingUser(account);
            }}
            onAdjustBalance={setBalanceUser}
            onResetPassword={setResetUser}
            onChangeStatus={(account) => {
              clearError();
              setStatusUser(account);
            }}
          />
        ) : null}
      </section>
      {editor ? (
        <UserFormModal
          user={editor.user}
          isSaving={isSubmitting}
          error={error}
          onSubmit={saveUser}
          onCancel={() => setEditor(null)}
        />
      ) : null}
      {balanceUser ? (
        <BalanceAdjustmentModal
          operatorId={user.id}
          user={balanceUser}
          onCancel={() => setBalanceUser(null)}
          onSuccess={async () => {
            await balanceLogs.clear();
            setBalanceUser(null);
            message.success(t('users.balanceAdjusted'));
            await list.refresh();
          }}
        />
      ) : null}
      {resetUser ? (
        <ResetPasswordModal
          user={resetUser}
          onCancel={() => setResetUser(null)}
          onSuccess={async () => {
            await operationLogs.clear();
            setResetUser(null);
            message.success(t('users.passwordReset'));
          }}
        />
      ) : null}
      <ResponsiveModal
        title={statusUser?.isEnabled ? t('users.disableUser') : t('users.enableUser')}
        visible={Boolean(statusUser)}
        unmountOnExit
        confirmLoading={isSubmitting}
        okText={statusUser?.isEnabled ? t('users.confirmDisable') : t('users.confirmEnable')}
        onOk={updateStatus}
        onCancel={() => setStatusUser(null)}
      >
        <p className={styles.description}>
          {statusUser?.isEnabled
            ? t('users.disablePrompt', { username: statusUser.username })
            : t('users.enablePrompt', { username: statusUser?.username })}
        </p>
        <RequestError error={error} />
      </ResponsiveModal>
      <ResponsiveModal
        title={t('users.delete')}
        visible={Boolean(deletingUser)}
        unmountOnExit
        confirmLoading={isSubmitting}
        okText={t('common.confirmDelete')}
        okButtonProps={{ status: 'danger' }}
        onOk={deleteUser}
        onCancel={() => setDeletingUser(null)}
      >
        <p className={styles.description}>
          {t('users.deletePrompt', {
            username: deletingUser?.username,
            balance: deletingUser?.balance,
          })}
        </p>
        <RequestError error={error} />
      </ResponsiveModal>
    </AdminLayout>
  );
}
