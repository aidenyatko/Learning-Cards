const assert = require('node:assert/strict')
const { randomUUID } = require('node:crypto')
const { readFileSync } = require('node:fs')
const { DatabaseSync } = require('node:sqlite')
const { test } = require('node:test')
const { openLibrary } = require('../packages/storage/src/library.ts')
const { migrate } = require('../packages/storage/src/migrate.ts')

function setup(t) {
  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  const adapter = {
    execSync: sql => db.exec(sql),
    isInTransactionSync: () => db.isTransaction,
    getFirstSync: (sql, ...args) => db.prepare(sql).get(...args) ?? null,
    getAllSync: (sql, ...args) => db.prepare(sql).all(...args).map(row => ({ ...row })),
    runSync: (sql, ...args) => db.prepare(sql).run(...args)
  }
  migrate(adapter, file => readFileSync('packages/storage/migrations/' + file, 'utf8'))
  return { db, adapter, library: openLibrary(adapter, randomUUID) }
}

test('reopening retains one profile, normalized roots, children and literal SQL text', t => {
  const { adapter, library } = setup(t)
  const root = library.createCategory('  A ')
  assert.equal(root.name, 'A')
  const child = library.createCategory("B'); DROP TABLE profiles; --", root.id)
  const nested = library.createCategory('A', child.id)
  const reopened = openLibrary(adapter, randomUUID)
  assert.equal(reopened.profileId, library.profileId)
  const rows = reopened.listCategories()
  assert.equal(rows.length, 3)
  for (const item of [root, child, nested]) assert.deepEqual(rows.find(r => r.id === item.id), item)
})

test('rejects invalid names and repeats under the same parent only', t => {
  const { library } = setup(t)
  for (const input of ['', '  ', 'a>b', 'a\0b', null]) {
    assert.throws(() => library.createCategory(input), { code: 'invalid-name' })
  }
  const a = library.createCategory('A')
  const b = library.createCategory('B')
  library.createCategory('A', a.id)
  library.createCategory('A', b.id)
  for (const parent of [null, a.id, b.id]) {
    assert.throws(() => library.createCategory(' A ', parent), { code: 'duplicate' })
  }
  assert.equal(library.listCategories().length, 4)
})

test('never selects a foreign profile or attaches to missing or foreign parents', t => {
  const { db, adapter, library } = setup(t)
  const other = randomUUID()
  const parent = randomUUID()
  db.prepare('INSERT INTO profiles VALUES (?, 0, 0)').run(other)
  db.prepare('INSERT INTO categories VALUES (?, ?, NULL, ?, 0, 0)').run(parent, other, 'Private')
  assert.throws(() => openLibrary(adapter, randomUUID), { code: 'storage' })
  for (const id of [parent, randomUUID(), 'bad']) {
    assert.throws(() => library.createCategory('Child', id), { code: 'parent-unavailable' })
  }
  assert.deepEqual(library.listCategories(), [])
  assert.equal(db.prepare('SELECT count(*) AS n FROM categories').get().n, 1)
})

test('write failure rolls back, hides SQL and preserves caller transactions', t => {
  const { db, adapter, library } = setup(t)
  const root = library.createCategory('root')
  for (const id of ['bad', root.id]) {
    const failing = openLibrary(adapter, () => id)
    assert.throws(() => failing.createCategory('secret'), { code: 'storage', message: 'storage' })
    assert.equal(db.isTransaction, false)
  }
  db.exec('BEGIN')
  assert.throws(() => library.createCategory('nested'), { code: 'storage' })
  assert.equal(db.isTransaction, true)
  db.exec('ROLLBACK; PRAGMA foreign_keys = OFF')
  assert.throws(() => library.createCategory('unsafe'), { code: 'storage' })
  assert.deepEqual(library.listCategories(), [root])
})
