const assert = require('node:assert/strict')
const { DatabaseSync } = require('node:sqlite')
const { test } = require('node:test')
const { newId } = require('../src/library.ts')

test('device IDs use SQLite random bytes and UUID v4 version and variant bits', t => {
  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  const ids = new Set()
  for (let i = 0; i < 32; i++) {
    const id = newId({ getFirstSync: sql => db.prepare(sql).get() })
    assert.match(id, /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/)
    ids.add(id)
  }
  assert.equal(ids.size, 32)
})
