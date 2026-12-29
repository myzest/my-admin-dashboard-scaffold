import NextDocument, { Html, Head, Main, NextScript } from 'next/document';
import { DEFAULT_LOCALE } from '@/i18n/config';
import { getRequestLocale } from '@/i18n/server';

export default function Document({ locale }) {
  return (
    <Html lang={locale}>
      <Head />
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}

Document.getInitialProps = async (context) => {
  const props = await NextDocument.getInitialProps(context);
  return { ...props, locale: context.req ? getRequestLocale(context.req) : DEFAULT_LOCALE };
};
