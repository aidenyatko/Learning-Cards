const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const { test } = require('node:test')
const config = require('../app.json').expo

test('SovaDeck branding uses the approved asset and preserves upgrade identity', () => {
  assert.equal(config.name, 'SovaDeck')
  assert.equal(config.android.package, 'com.learningcards.mobile')
  assert.equal(config.android.versionCode, 4)
  assert.equal(config.android.allowBackup, false)
  assert.ok(config.android.blockedPermissions.includes('android.permission.INTERNET'))
  assert.equal(config.icon, config.android.adaptiveIcon.foregroundImage)
  const icon = readFileSync(join(__dirname, '..', config.icon))
  assert.equal(icon.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
  assert.equal(icon.readUInt32BE(16), icon.readUInt32BE(20))
  for (const file of ['_layout.tsx', 'settings.tsx']) {
    const source = readFileSync(join(__dirname, '../app', file), 'utf8')
    assert.match(source, /<BrandLogo size=/)
    assert.match(source, /\{appName\}/)
    assert.match(source, /by Aidenyatko/)
  }
})