import { useTranslations } from 'use-intl';
import PageHeader from '@/components/PageHeader';
import AccountDetails from '../AccountDetails';
import PasswordForm from '../PasswordForm';
import AdminLayout from './AdminLayout';

export default function AdminProfilePage({ user }) {
  const t = useTranslations();
  return (
    <AdminLayout user={user}>
      <PageHeader title={t('navigation.profile')} />
      <AccountDetails user={user} roleLabel={t('auth.admin')} />
      <PasswordForm endpoint="/api/admin/password" />
    </AdminLayout>
  );
}
