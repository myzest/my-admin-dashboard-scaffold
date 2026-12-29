import { createTranslator } from 'use-intl/core';
import zhCN from './messages/zh-CN.json' with { type: 'json' };
import enUS from './messages/en-US.json' with { type: 'json' };
import ruRU from './messages/ru-RU.json' with { type: 'json' };

export const DEFAULT_LOCALE = 'zh-CN';
export const LOCALE_COOKIE = 'starter_locale';
export const LANGUAGES = { 'zh-CN': '简体中文', 'en-US': 'English', 'ru-RU': 'Русский' };
export const MESSAGES = { 'zh-CN': zhCN, 'en-US': enUS, 'ru-RU': ruRU };

export function getTranslator(locale = DEFAULT_LOCALE) {
  return createTranslator({ locale, messages: MESSAGES[locale] });
}

// Request and storage failures are raised outside React.
export function getClientMessage(key) {
  return getTranslator(globalThis.document?.documentElement.lang)(key);
}
