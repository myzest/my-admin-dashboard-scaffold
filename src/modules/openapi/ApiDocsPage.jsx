import { useMemo } from 'react';
import { useTranslations, useLocale } from 'use-intl';
import dynamic from 'next/dynamic';
import { Button, Spin } from '@arco-design/web-react';
import { AdminLayout } from '@/modules/auth/admin/client';
import PageHeader from '@/components/PageHeader';
import { createOpenApiDocument } from './document';
import styles from './ApiDocsPage.module.css';
import '@scalar/api-reference-react/style.css';

function ApiDocsLoading() {
  const t = useTranslations();
  return <Spin tip={t('apiDocs.loading')} />;
}

const ApiReference = dynamic(
  () => import('@scalar/api-reference-react').then((module) => module.ApiReferenceReact),
  { ssr: false, loading: ApiDocsLoading },
);

export default function ApiDocsPage({ user, apiDocument }) {
  const t = useTranslations();
  const locale = useLocale();
  // Only the on-screen copy is translated; the download is the canonical contract.
  const document = useMemo(
    () => createOpenApiDocument(apiDocument.components, locale),
    [apiDocument.components, locale],
  );
  return (
    <AdminLayout user={user}>
      <PageHeader title={t('navigation.apiDocs')}>
        <Button
          href={`data:application/json;charset=utf-8,${encodeURIComponent(JSON.stringify(apiDocument, null, 2))}`}
          download="openapi.json"
        >
          {t('apiDocs.download')}
        </Button>
      </PageHeader>
      <section className={styles.reference} aria-label={t('apiDocs.reference')}>
        <ApiReference
          configuration={{
            content: document,
            localization: { locale: { 'zh-CN': 'zh-CN', 'en-US': 'en', 'ru-RU': 'ru' }[locale] },
            layout: 'classic',
            theme: 'none',
            darkMode: false,
            hideDarkModeToggle: true,
            withDefaultFonts: false,
            hideClientButton: true,
            documentDownloadType: 'none',
            showDeveloperTools: 'never',
            agent: { disabled: true },
            telemetry: false,
            proxyUrl: '',
          }}
        />
      </section>
    </AdminLayout>
  );
}
