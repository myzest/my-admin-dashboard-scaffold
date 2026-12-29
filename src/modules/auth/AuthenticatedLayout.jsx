import { useState } from 'react';
import { useRouter } from 'next/router';
import { useSWRConfig } from 'swr';
import AppLayout from '@/components/AppLayout';
import RequestError from '@/components/RequestError';
import { getHomePath } from '@/config/access';
import useAuthRequest from './useAuthRequest';

export default function AuthenticatedLayout({ user, navigation, title, children }) {
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [error, setError] = useState(null);
  const { mutate } = useSWRConfig();
  const router = useRouter();
  const request = useAuthRequest();

  async function logout() {
    setIsLoggingOut(true);
    setError(null);
    try {
      await request('/api/auth/logout', { method: 'POST' });
      await mutate(() => true, undefined, { revalidate: false });
      await router.replace('/login');
    } catch (requestError) {
      setError(requestError);
    } finally {
      setIsLoggingOut(false);
    }
  }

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
