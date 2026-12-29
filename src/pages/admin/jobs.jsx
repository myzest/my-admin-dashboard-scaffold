import { useTranslations, useLocale } from 'use-intl';
import Head from 'next/head';
import { getSiteName } from '@/config/site';
import { requirePageAuth } from '@/modules/auth/server';
import { JobBoardPage } from '@/modules/job-board/client';

export default function JobsRoute({ user }) {
  const t = useTranslations();
  const locale = useLocale();
  return (
    <>
      <Head>
        <title>{`${t('navigation.jobs')} · ${getSiteName(locale)}`}</title>
      </Head>
      <JobBoardPage user={user} />
    </>
  );
}

export function getServerSideProps(context) {
  return requirePageAuth(context, { role: 'admin' });
}
