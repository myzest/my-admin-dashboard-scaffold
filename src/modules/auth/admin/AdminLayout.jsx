import { useTranslations } from 'use-intl';
import { adminNavigation } from '@/config/admin-navigation';
import AuthenticatedLayout from '../AuthenticatedLayout';

export default function AdminLayout({ user, children }) {
  const t = useTranslations();
  return (
    <AuthenticatedLayout
      user={user}
      navigation={adminNavigation}
      title={t('navigation.adminWorkspace')}
    >
      {children}
    </AuthenticatedLayout>
  );
}
