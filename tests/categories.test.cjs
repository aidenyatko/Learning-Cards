const { DatabaseSync } = require('node:sqlite')
const { randomUUID } = require('node:crypto')
const { readFileSync } = require('node:fs')
const { test } = require('node:test')
const assert = require('node:assert/strict')

function setup(t) {
  const db = new DatabaseSync(':memory:', { enableForeignKeyConstraints: false })
  t.after(() => db.close())
  db.exec(readFileSync('packages/storage/migrations/001_profiles_categories.sql', 'utf8'))
  const profile = randomUUID()
  const other = randomUUID()
  const now = Date.now()
  const create = db.prepare('INSERT INTO profiles VALUES (?, ?, ?)')
  for (const id of [profile, other]) create.run(id, now, now)
  const insert = db.prepare('INSERT INTO categories VALUES (?, ?, ?, ?, ?, ?)')
  function add(name, parent = null, owner = profile, id = randomUUID()) {
    insert.run(id, owner, parent, name, now, now)
    return id
  }
  return { db, profile, other, add }
}

test('schema version, UUID format and timestamp order', t => {
  const { db, add } = setup(t)
  assert.equal(db.prepare('PRAGMA user_version').get().user_version, 1)
  assert.throws(() => add('A', null, undefined, 'invalid'), /CHECK/)
  assert.throws(() => db.exec('UPDATE profiles SET updated_at = 0'), /CHECK/)
})

test('unique siblings and roots per profile, no cross-profile links', t => {
  const { other, add } = setup(t)
  const root = add('Язык')
  add('Язык', null, other)
  assert.throws(() => add('Язык'), /UNIQUE/)
  add('Тема', root)
  add('Тема', add('Код'))
  assert.throws(() => add('Тема', root), /UNIQUE/)
  assert.throws(() => add('Тема', root, other), /FOREIGN KEY/)
  assert.throws(() => add('  '), /CHECK/)
})

test('tree moves cannot form cycles at any depth', t => {
  const { db, add } = setup(t)
  const root = add('Root')
  let leaf = root
  for (let i = 0; i < 32; i++) leaf = add('Child', leaf)
  const move = db.prepare('UPDATE categories SET parent_id = ? WHERE id = ?')
  assert.throws(() => move.run(leaf, root), /category cycle/)
  move.run(null, leaf)
  move.run(leaf, root)
})

test('cyclic inserts abort the whole statement', t => {
  const { db, profile, add } = setup(t)
  const a = randomUUID()
  const b = randomUUID()
  assert.throws(() => add('Self', a, profile, a), /category cycle/)
  const pair = db.prepare(`INSERT INTO categories VALUES
    (?, ?, ?, 'A', 0, 0), (?, ?, ?, 'B', 0, 0)`)
  assert.throws(() => pair.run(a, profile, b, b, profile, a), /category cycle/)
  assert.equal(db.prepare('SELECT count(*) AS n FROM categories').get().n, 0)
})
