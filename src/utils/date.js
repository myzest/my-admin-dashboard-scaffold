export function formatDateTime(value, locale) {
  return value ? new Date(value).toLocaleString(locale, { hour12: false }) : '—';
}
