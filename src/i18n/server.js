import Negotiator from 'negotiator';
import { DEFAULT_LOCALE, LANGUAGES, LOCALE_COOKIE } from './config.js';

const locales = Object.keys(LANGUAGES);

export function getRequestLocale(req) {
  const saved = req.cookies?.[LOCALE_COOKIE];
  if (locales.includes(saved)) return saved;

  for (const language of new Negotiator(req).languages()) {
    const base = language.toLowerCase().split('-')[0];
    const match = locales.find((locale) => locale.startsWith(`${base}-`));
    if (match) return match;
  }
  return DEFAULT_LOCALE;
}
