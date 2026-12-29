import { DEFAULT_LOCALE } from '../i18n/config.js';

export const site = {
  // Replace the map with a single string to use the same brand in every language.
  name: { 'zh-CN': '后台管理', 'en-US': 'Admin Console', 'ru-RU': 'Панель управления' },
  // Place a logo in public/ and set its URL here, for example '/logo.svg'.
  logo: '',
};

export function getSiteName(locale = DEFAULT_LOCALE) {
  return typeof site.name === 'string' ? site.name : site.name[locale];
}
