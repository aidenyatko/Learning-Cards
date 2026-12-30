const test = require('node:test')
const assert = require('node:assert/strict')
const { resolveLanguage, translate } = require('../src/locale.ts')

test('offline language choice and fallback', () => {
  assert.equal(resolveLanguage(null, 'uk-UA'), 'uk')
  assert.equal(resolveLanguage(null, 'ru_RU'), 'ru')
  assert.equal(resolveLanguage('uk', 'ru-RU'), 'uk')
  assert.equal(resolveLanguage('invalid', 'de-DE'), 'en')
  assert.equal(translate('en', 'Библиотека'), 'Library')
  assert.equal(translate('uk', 'Библиотека'), 'Бібліотека')
  assert.equal(translate('ru', 'Библиотека'), 'Библиотека')
})
