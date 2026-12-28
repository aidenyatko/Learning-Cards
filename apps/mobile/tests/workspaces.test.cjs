const assert = require('node:assert/strict')
const { realpathSync } = require('node:fs')
const { resolve } = require('node:path')
const { test } = require('node:test')

test('mobile resolves categories to the local TypeScript entry point', () => {
  assert.equal(
    realpathSync(require.resolve('@learning-cards/categories')),
    realpathSync(resolve(__dirname, '../../../packages/categories/src/index.ts'))
  )
})
