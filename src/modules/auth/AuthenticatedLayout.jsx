import { useRouter } from 'next/router';
import { useSWRConfig } from 'swr';
import AppLayout from '@/components/AppLayout';
import RequestError from '@/components/RequestError';
import { getHomePath } from '@/config/access';
import { notifySessionChange } from '@/lib/useSessionSync';
import useSubmit from '@/lib/useSubmit';
import useAuthRequest from './useAuthRequest';

export default function AuthenticatedLayout({ user, navigation, title, children }) {
  const { isSubmitting: isLoggingOut, error, createSubmitHandler } = useSubmit();
  const { mutate } = useSWRConfig();
  const router = useRouter();
  const request = useAuthRequest();

  const logout = createSubmitHandler(async () => {
    await request('/api/auth/logout', { method: 'POST' });
    notifySessionChange();
    await mutate(() => true, undefined, { revalidate: false });
    await router.replace('/login');
  });

  return (
    <AppLayout
      user={user}
      navigation={navigation}
      title={title}
      homePath={getHomePath(user)}
      onLogout={logout}
      isLoggingOut={isLoggingOut}
    >
      <RequestError error={error} />
      {children}
    </AppLayout>
  );
}
