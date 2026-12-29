import { useTranslations } from 'use-intl';
import { userNavigation } from '@/config/user-navigation';
import AuthenticatedLayout from '../AuthenticatedLayout';

export default function UserLayout({ user, children }) {
  const t = useTranslations();
  return (
    <AuthenticatedLayout
      user={user}
      navigation={userNavigation}
      title={t('navigation.userWorkspace')}
    >
      {children}
    </AuthenticatedLayout>
  );
}
