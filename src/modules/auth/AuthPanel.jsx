import { useLocale } from 'use-intl';
import Head from 'next/head';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { getSiteName } from '@/config/site';
import SiteBrand from '@/components/SiteBrand';
import styles from './AuthPanel.module.css';

export default function AuthPanel({ title, documentTitle, children }) {
  const locale = useLocale();
  return (
    <main className={styles.page}>
      <Head>
        <title>{`${documentTitle} · ${getSiteName(locale)}`}</title>
      </Head>
      <div className={styles.brand}>
        <SiteBrand iconClassName={styles.brandIcon} />
        <LanguageSwitcher />
      </div>
      <section className={styles.panel} aria-labelledby="auth-title">
        <h1 id="auth-title" className={styles.heading}>
          {title}
        </h1>
        {children}
      </section>
    </main>
  );
}
