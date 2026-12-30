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

test('LC006e scoped search matches only the opened topic and preserves stored cards', t => {
  const { library: l } = setup(t)
  const a = l.createCategory('A')
  const b = l.createCategory('B')
  const card = l.createCard(a.id, { ...flash, term: 'Unique term', answer: 'Unique answer', explanation: 'Unique explanation' })
  const other = l.createCard(b.id, { ...flash, term: 'Unique term' })
  for (const query of ['unique term', 'unique answer', 'unique explanation']) {
    assert.deepEqual(l.searchCards(query, a.id).map(row => row.id), [card.id])
  }
  assert.deepEqual(l.searchCards('missing', a.id), [])
  assert.deepEqual(l.searchCards('', a.id).map(row => row.id), [card.id])
  assert.deepEqual(new Set(l.searchCards('unique term').map(row => row.id)), new Set([card.id, other.id]))
})

test('LC003 plain edits, literal search, tags and atomic cleanup', t => {
  const { library: l, db } = setup(t)
  const { id } = l.createCategory('root')
  const c = l.createCard(id, flash, [' SQL ', 'SQL', 'Тест'])
  assert.deepEqual(l.searchCards('тест', id), [])
  assert.deepEqual(l.searchCards('SQL'), [])
  l.editCard(c.id, { ...flash, explanation: 'updated' })
  assert.deepEqual(l.searchCards('updated', id, 'SQL')[0].tags.sort(), ['SQL', 'Тест'])
  assert.deepEqual(l.searchCards('%_'), [])
  assert.throws(() => l.editCard(c.id, { ...flash, term: 'lost' }, ['bad\0']))
  assert.equal(l.searchCards('', id, 'SQL')[0].term, flash.term)
  l.editCard(c.id, { ...flash, term: '100%_Ж', explanation: 'Пояснение' }, ['other'])
  assert.deepEqual(l.searchCards('', id, 'SQL'), [])
  assert.equal(l.searchCards('%_ж', id, 'other')[0].id, c.id)
  assert.equal(l.searchCards('пояс')[0].createdAt, c.createdAt)
  assert.throws(() => l.deleteCategory(id))
  l.deleteCard(c.id)
  assert.throws(() => l.deleteCard(c.id))
  assert.equal(db.prepare('SELECT count(*) AS n FROM card_tags').get().n, 0)
  l.deleteCategory(id)
  assert.deepEqual(l.listCategories(), [])
})

test('LC003 tree moves reject cycles and preserve reviews', t => {
  const { library: l, db } = setup(t)
  const a = l.createCategory('A')
  const b = l.createCategory('B', a.id)
  assert.throws(() => l.editCategory(a.id, 'lost', b.id))
  assert.throws(() => l.deleteCategory(a.id))
  assert.throws(() => l.editCategory(b.id, 'A', null), { code: 'duplicate' })
  l.editCategory(b.id, ' C ', null)
  assert.deepEqual(l.listCategories(), [a, { id: b.id, parentId: null, name: 'C' }])
  const c = l.createCard(a.id, flash, ['tag'])
  db.prepare("INSERT INTO review_states VALUES (?, ?, 1, '{}', '{}', 'v')").run(l.profileId, c.id)
  db.prepare("INSERT INTO review_history VALUES (?, ?, ?, 1, 'good', 'new', 'flashcard', 'v')")
    .run(randomUUID(), l.profileId, c.id)
  l.moveCard(c.id, b.id)
  l.editCard(c.id, { ...flash, term: 'changed' })
  assert.throws(() => l.deleteCard(c.id))
  assert.deepEqual(l.searchCards('', a.id), [])
  assert.equal(l.searchCards('changed', b.id, 'tag')[0].id, c.id)
  assert.equal(db.prepare('SELECT card_id FROM review_history').get().card_id, c.id)
  assert.equal(db.prepare('SELECT card_id FROM review_states').get().card_id, c.id)
})

test('LC003 foreign categories and cards cannot be searched or modified', t => {
  const { library: l, db } = setup(t)
  const a = l.createCategory('A')
  const c = l.createCard(a.id, flash)
  const other = randomUUID()
  db.prepare('INSERT INTO profiles(id, created_at, updated_at) VALUES (?, 1, 1)').run(other)
  db.prepare('UPDATE categories SET profile_id = ? WHERE id = ?').run(other, l.createCategory('foreign').id)
  const dest = db.prepare('SELECT id FROM categories WHERE profile_id = ?').get(other).id
  const foreign = l.createCard(a.id, flash)
  db.prepare('UPDATE cards SET profile_id = ?, category_id = ? WHERE id = ?').run(other, dest, foreign.id)
  assert.deepEqual(l.searchCards().map(row => row.id), [c.id])
  assert.throws(() => l.searchCards('', dest))
  assert.throws(() => l.editCategory(a.id, 'A', dest))
  assert.throws(() => l.deleteCategory(dest))
  assert.throws(() => l.moveCard(c.id, dest))
  assert.throws(() => l.moveCard(foreign.id, a.id))
  assert.throws(() => l.editCard(foreign.id, flash))
  assert.throws(() => l.deleteCard(foreign.id))
})
