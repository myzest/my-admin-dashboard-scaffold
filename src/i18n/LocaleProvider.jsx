import { createContext, useState } from 'react';
import { ConfigProvider } from '@arco-design/web-react';
import zhCN from '@arco-design/web-react/lib/locale/zh-CN';
import enUS from '@arco-design/web-react/lib/locale/en-US';
import ruRU from '@arco-design/web-react/lib/locale/ru-RU';
import { IntlProvider } from 'use-intl';
import { DEFAULT_LOCALE, LOCALE_COOKIE, MESSAGES } from './config';

export const LocaleChangeContext = createContext(null);

const arcoLocales = { 'zh-CN': zhCN, 'en-US': enUS, 'ru-RU': ruRU };
const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

export default function LocaleProvider({ initialLocale = DEFAULT_LOCALE, children }) {
  const [locale, setLocale] = useState(initialLocale);

  function changeLocale(nextLocale) {
    document.cookie = `${LOCALE_COOKIE}=${nextLocale}; Path=/; Max-Age=31536000; SameSite=Lax`;
    document.documentElement.lang = nextLocale;
    setLocale(nextLocale);
  }

  return (
    <IntlProvider locale={locale} messages={MESSAGES[locale]} timeZone={timeZone}>
      <LocaleChangeContext.Provider value={changeLocale}>
        <ConfigProvider locale={arcoLocales[locale]} size="default">
          {children}
        </ConfigProvider>
      </LocaleChangeContext.Provider>
    </IntlProvider>
  );
}
