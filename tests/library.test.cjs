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

const flash = { type: 'flashcard', term: '    const x = 1\n', answer: " **A** ' ; DROP TABLE cards;" }
const choice = { type: 'multiple_choice', term: '?', answer: 'A', explanation: '## Why\n' }

test('cards preserve Markdown and belong only to the selected node after reopening', t => {
  const { library, adapter } = setup(t)
  const root = library.createCategory('root')
  const child = library.createCategory('child', root.id)
  const first = library.createCard(root.id, { ...flash, profileId: 'ignored', createdAt: -1 })
  assert.equal(first.term, flash.term)
  assert.equal(first.answer, flash.answer)
  assert.equal(first.createdAt, first.updatedAt)
  assert.ok(first.createdAt > 0)
  assert.deepEqual(first.wrong, [])
  const options = [['B', 'C'], ['B', 'C', 'D']]
  const saved = options.map(wrong => library.createCard(child.id, { ...choice, wrong }))
  const reopened = openLibrary(adapter, randomUUID)
  assert.deepEqual(reopened.listCards(root.id), [first])
  const rows = reopened.listCards(child.id)
  assert.equal(rows.length, 2)
  saved.forEach((item, index) => {
    assert.deepEqual(item.wrong, options[index])
    assert.deepEqual(rows.find(row => row.id === item.id), item)
  })
})

test('invalid card fields and choices never persist', t => {
  const { library } = setup(t)
  const { id } = library.createCategory('root')
  const invalid = [
    { type: 'bad' }, { term: '\t\u0085' }, { answer: null }, { explanation: 'x\0' },
    { term: 'x\0' }, { wrong: ['B', 'C'] }, { wrong: null }
  ]
  for (const patch of invalid) {
    assert.throws(() => library.createCard(id, { ...flash, ...patch }), /Invalid card field/)
  }
  for (const wrong of [[], ['B'], ['A ', 'B'], ['B', '\u0085B'], ['B', 'C', 'C'],
    ['B', 'C', 'D', 'E'], ['B', ' '], ['B', null], Array(2)]) {
    assert.throws(() => library.createCard(id, { ...choice, wrong }), { field: 'wrong' })
  }
  assert.deepEqual(library.listCards(id), [])
})

test('card writes roll back on UUID collisions and reject foreign or missing nodes', t => {
  const { db, library, adapter } = setup(t)
  const { id } = library.createCategory('root')
  const card = library.createCard(id, flash)
  const duplicate = openLibrary(adapter, () => card.id)
  assert.throws(() => duplicate.createCard(id, flash), { message: 'storage' })
  assert.equal(db.isTransaction, false)
  const other = randomUUID()
  const foreign = randomUUID()
  db.prepare('INSERT INTO profiles VALUES (?, 0, 0)').run(other)
  db.prepare('INSERT INTO categories VALUES (?, ?, NULL, ?, 0, 0)').run(foreign, other, 'private')
  for (const target of [foreign, randomUUID(), 'bad']) {
    assert.throws(() => library.createCard(target, flash), { code: 'parent-unavailable' })
    assert.throws(() => library.listCards(target), { code: 'parent-unavailable' })
  }
  assert.equal(db.prepare('SELECT count(*) AS n FROM cards').get().n, 1)
})
