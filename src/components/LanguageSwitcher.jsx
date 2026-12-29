import { useContext } from 'react';
import { Button, Dropdown, Menu } from '@arco-design/web-react';
import { IconDown, IconLanguage } from '@arco-design/web-react/icon';
import { useLocale, useTranslations } from 'use-intl';
import { LANGUAGES } from '@/i18n/config';
import { LocaleChangeContext } from '@/i18n/LocaleProvider';
import styles from './LanguageSwitcher.module.css';

export default function LanguageSwitcher() {
  const locale = useLocale();
  const t = useTranslations();
  const changeLocale = useContext(LocaleChangeContext);

  return (
    <Dropdown
      trigger="click"
      position="br"
      triggerProps={{ escToClose: true }}
      droplist={
        <Menu selectedKeys={[locale]} onClickMenuItem={changeLocale}>
          {Object.entries(LANGUAGES).map(([code, name]) => (
            <Menu.Item key={code}>
              <span lang={code}>{name}</span>
            </Menu.Item>
          ))}
        </Menu>
      }
    >
      <Button
        type="text"
        className={styles.switcher}
        aria-label={t('common.language')}
        aria-haspopup="menu"
        icon={<IconLanguage />}
        onClick={(event) => event.currentTarget.focus({ preventScroll: true })}
      >
        <span className={styles.name}>
          {LANGUAGES[locale]} <IconDown />
        </span>
      </Button>
    </Dropdown>
  );
}
