const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const { test } = require('node:test')
const { PNG } = require('pngjs')
const config = require('../app.json').expo

test('SovaDeck uses the same approved artwork in a padded Android launcher icon', () => {
  assert.equal(config.name, 'SovaDeck')
  assert.equal(config.android.package, 'com.learningcards.mobile')
  assert.equal(config.android.versionCode, 6)
  assert.equal(config.version, '1.0.1')
  assert.equal(config.android.allowBackup, false)
  assert.ok(config.android.blockedPermissions.includes('android.permission.INTERNET'))
  const original = PNG.sync.read(readFileSync(join(__dirname, '..', config.icon)))
  const foreground = PNG.sync.read(readFileSync(join(__dirname, '..', config.android.adaptiveIcon.foregroundImage)))
  assert.equal(original.width, original.height)
  assert.equal(foreground.width, foreground.height)
  assert.ok(foreground.width > original.width)
  const offset = Math.floor((foreground.width - original.width) / 2)
  assert.equal(foreground.data[3], 0)
  for (let row = 0; row < original.height; row++) {
    const from = row * original.width * 4
    const to = ((row + offset) * foreground.width + offset) * 4
    assert.ok(original.data.subarray(from, from + original.width * 4).equals(
      foreground.data.subarray(to, to + original.width * 4)))
  }
})

test('Startup and primary screen headers use the brand, not the Settings footer', () => {
  const source = readFileSync(join(__dirname, '../app/_layout.tsx'), 'utf8')
  assert.match(source, /<BrandLogo size=/)
  assert.match(source, /\{appName\}/)
  assert.match(source, /by Aidenyatko/)
  const ui = readFileSync(join(__dirname, '../src/ui.tsx'), 'utf8')
  assert.match(ui, /branded && <BrandLogo size=/)
  for (const file of ['index', 'library', 'stats', 'settings']) {
    const page = readFileSync(join(__dirname, '../app', file + '.tsx'), 'utf8')
    assert.match(page, /<Page(?: key="library")? title=\{tr\(.+?\)\} branded/)
    if (file === 'library') assert.match(page, /<Page key="library" title=\{tr\(.+?\)\} branded/)
  }
  const settings = readFileSync(join(__dirname, '../app/settings.tsx'), 'utf8')
  assert.doesNotMatch(settings, /<BrandLogo/)
  assert.match(settings, /by Aidenyatko/)
})