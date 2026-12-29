import { useTranslations } from 'use-intl';
import PageHeader from '@/components/PageHeader';
import AccountDetails from '../AccountDetails';
import PasswordForm from '../PasswordForm';
import UserLayout from './UserLayout';

export default function UserProfilePage({ user }) {
  const t = useTranslations();
  return (
    <UserLayout user={user}>
      <PageHeader title={t('navigation.profile')} />
      <AccountDetails user={user} roleLabel={t('auth.user')} />
      <PasswordForm endpoint="/api/user/password" />
    </UserLayout>
  );
}
