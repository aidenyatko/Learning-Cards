const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readPreference, resolveTheme, palette } = require('../src/theme.ts')

test('missing or unrecognized preferences follow the current system theme', () => {
  for (const value of [null, '', 'auto', 'system', 'invalid']) {
    const preference = readPreference(value)
    assert.equal(preference, 'system')
    assert.equal(resolveTheme(preference, 'dark'), 'dark')
    assert.equal(resolveTheme(preference, 'light'), 'light')
    assert.equal(resolveTheme(preference, null), 'light')
  }
})

test('explicit light and dark preferences override the system theme', () => {
  for (const value of ['dark', 'light']) {
    assert.equal(resolveTheme(readPreference(value), 'light'), value)
    assert.equal(resolveTheme(readPreference(value), 'dark'), value)
  }
})

function luminance(color) {
  const [r, g, b] = color.slice(1).match(/../g).map(hex => {
    const channel = Number.parseInt(hex, 16) / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

test('text and button contrast reaches 4.5:1 in both themes', () => {
  for (const c of Object.values(palette)) {
    const pairs = [[c.onPrimary, c.primary], [c.primary, c.tint], [c.text, c.background],
      [c.text, c.card], [c.secondary, c.card], [c.secondary, c.background], [c.primary, c.card]]
    for (const [fg, bg] of pairs) {
      const a = luminance(fg)
      const b = luminance(bg)
      assert.ok((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 4.5, `${fg} on ${bg}`)
    }
  }
})
