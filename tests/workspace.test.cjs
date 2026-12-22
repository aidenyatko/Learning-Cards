const assert = require('node:assert/strict')
const { realpathSync } = require('node:fs')
const { test } = require('node:test')

test('storage resolves to the local workspace', () => {
  assert.equal(
    realpathSync(require.resolve('@learning-cards/storage/package.json')),
    realpathSync('packages/storage/package.json')
  )
})
