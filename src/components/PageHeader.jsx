import { useLocale } from 'use-intl';
import Head from 'next/head';
import { getSiteName } from '@/config/site';
import styles from '@/styles/workspace.module.css';

export default function PageHeader({ title, children }) {
  const locale = useLocale();
  return (
    <>
      <Head>
        <title>{`${title} · ${getSiteName(locale)}`}</title>
      </Head>
      <div className={styles.pageHeading}>
        <h1>{title}</h1>
        {children}
      </div>
    </>
  );
}
