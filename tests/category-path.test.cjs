const { test } = require('node:test')
const assert = require('node:assert/strict')
const { normalizeCategoryName, parseCategoryPath, formatCategoryPath } = require('@learning-cards/categories')

test('category names trim Unicode whitespace only at the edges', () => {
  const name = 'Язык  и\tтекст\u00a0📖'
  assert.equal(normalizeCategoryName(`\uFEFF \u0085\t${name}\u3000\n\u202F`), name)
  for (const invalid of ['', '\n\r\t', '\u0085\u00A0\u3000', 'A>B', 'A\0B']) {
    assert.throws(() => normalizeCategoryName(invalid), RangeError)
  }
})

test('paths round-trip to canonical separators without changing input names', () => {
  const names = Object.freeze([' Python ', 'Asyncio', 'Event loop'])
  assert.equal(formatCategoryPath(names), 'Python > Asyncio > Event loop')
  assert.equal(names[0], ' Python ')
  assert.deepEqual(parseCategoryPath('Тема'), ['Тема'])
  const parts = parseCategoryPath(' Язык\u2003>Глава  1 >\tПример, "А" ')
  assert.deepEqual(parts, ['Язык', 'Глава  1', 'Пример, "А"'])
  assert.deepEqual(parseCategoryPath(formatCategoryPath(parts)), parts)
})

test('reject empty segments, embedded NUL, and ambiguous names before joining', () => {
  for (const path of ['', ' ', '>A', 'A>', 'A>>B', 'A>\u2003>B', 'A>B\0C']) {
    assert.throws(() => parseCategoryPath(path), RangeError)
  }
  for (const names of [[], [''], ['A', '\t'], ['A>B'], ['A', 'B\0C']]) {
    assert.throws(() => formatCategoryPath(names), RangeError)
  }
})

test('deep category paths do not require recursion', () => {
  const names = Array.from({ length: 10_000 }, (_, i) => `Тема ${i}`)
  assert.deepEqual(parseCategoryPath(formatCategoryPath(names)), names)
})
