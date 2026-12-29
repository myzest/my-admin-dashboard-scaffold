import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getSiteName, site } from '../src/config/site.js';
import { getTranslator, LANGUAGES, LOCALE_COOKIE, MESSAGES } from '../src/i18n/config.js';
import { getRequestLocale } from '../src/i18n/server.js';

test('a saved language overrides browser preferences; unsupported languages fall back to Chinese', () => {
  function resolve(acceptLanguage, saved) {
    return getRequestLocale({
      headers: { 'accept-language': acceptLanguage },
      cookies: { [LOCALE_COOKIE]: saved },
    });
  }

  assert.equal(resolve('en-GB'), 'en-US');
  assert.equal(resolve('de, en;q=0.5, ru;q=0.8'), 'ru-RU');
  assert.equal(resolve('ru-RU, en;q=0.9', 'zh-CN'), 'zh-CN');
  assert.equal(resolve('zh-CN', 'en-US'), 'en-US');
  assert.equal(resolve('ru', 'unknown'), 'ru-RU');
  assert.equal(resolve('fr, ru;q=0'), 'zh-CN');
  assert.equal(resolve(undefined), 'zh-CN');
});

test('all language packs have the same keys and interpolation parameters', () => {
  function parameters(messages) {
    const keys = {};
    for (const [group, entries] of Object.entries(messages)) {
      for (const [key, message] of Object.entries(entries)) {
        assert.ok(message.trim(), `${group}.${key}`);
        keys[`${group}.${key}`] = (message.match(/\{\w+\}/g) || []).sort();
      }
    }
    return keys;
  }

  for (const locale of Object.keys(LANGUAGES)) {
    assert.deepEqual(parameters(MESSAGES[locale]), parameters(MESSAGES['zh-CN']), locale);
    const message = getTranslator(locale)('users.deletePrompt', {
      username: 'Sample_01',
      balance: '1234.5000',
    });
    assert.match(message, /Sample_01/);
    assert.match(message, /1234\.5000/);
  }
});

test('a custom brand can use the same name in all languages', () => {
  const original = site.name;
  try {
    site.name = 'Example';
    for (const locale of Object.keys(LANGUAGES)) assert.equal(getSiteName(locale), 'Example');
  } finally {
    site.name = original;
  }
});
