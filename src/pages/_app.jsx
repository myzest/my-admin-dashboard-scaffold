// Load Arco before page modules so their CSS can override its default controls.
import '@arco-design/web-react/dist/css/arco.css';
import '@/styles/globals.css';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { SWRConfig } from 'swr';
import { request } from '@/lib/request';
import useSessionSync from '@/lib/useSessionSync';
import LocaleProvider from '@/i18n/LocaleProvider';
import LayoutPreferencesProvider from '@/components/LayoutPreferencesProvider';

const swrOptions = {
  fetcher: request,
  errorRetryCount: 2,
  shouldRetryOnError: (error) => !error.status || error.status >= 500,
};

export default function App({ Component, pageProps }) {
  const router = useRouter();
  const userId = pageProps.user?.id;
  const isSessionStale = useSessionSync();
  if (isSessionStale) return null;

  return (
    <LocaleProvider initialLocale={pageProps.locale}>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <LayoutPreferencesProvider>
        <SWRConfig
          key={userId || 'guest'}
          value={{
            ...swrOptions,
            provider: () => new Map(),
            onError: (error) => {
              if (userId && error.status === 401) router.replace('/login');
            },
          }}
        >
          <Component {...pageProps} />
        </SWRConfig>
      </LayoutPreferencesProvider>
    </LocaleProvider>
  );
}
