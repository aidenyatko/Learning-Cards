const { DatabaseSync } = require('node:sqlite')
const { randomUUID } = require('node:crypto')
const { readFileSync } = require('node:fs')
const { test } = require('node:test')
const assert = require('node:assert/strict')

function setup(t) {
  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  for (const name of ['001_profiles_categories', '002_cards']) {
    db.exec(readFileSync(`packages/storage/migrations/${name}.sql`, 'utf8'))
  }
  assert.equal(db.prepare('PRAGMA user_version').get().user_version, 2)
  const owner = randomUUID()
  const other = randomUUID()
  const category = randomUUID()
  db.prepare('INSERT INTO profiles VALUES (?,0,0),(?,0,0)').run(owner, other)
  db.prepare("INSERT INTO categories VALUES (?,?,NULL,'Test',0,0)").run(category, owner)
  function add(type, [a = null, b = null, c = null] = [], profile = owner) {
    const id = randomUUID()
    db.prepare(`INSERT INTO cards (id, profile_id, category_id, type, term, answer,
      wrong_1, wrong_2, wrong_3, created_at, updated_at)
      VALUES (?, ?, ?, ?, 'Question', 'A', ?, ?, ?, 0, 0)`)
      .run(id, profile, category, type, a, b, c)
    return id
  }
  return { db, owner, other, add }
}

test('only quizzes expose options, exactly one correct', t => {
  const { db, add } = setup(t)
  add('flashcard')
  add('multiple_choice', ['B', 'C'])
  add('multiple_choice', ['B', 'C', 'D'])
  const groups = db.prepare(`SELECT count(*) AS size, sum(is_correct) AS hits
    FROM answer_options GROUP BY card_id ORDER BY size`).all()
  assert.deepEqual(groups.map(g => [g.size, g.hits]), [[3, 1], [4, 1]])
  assert.throws(() => db.exec("UPDATE cards SET answer = 'B'"), /CHECK/)
})

test('reject invalid formats, counts and duplicate options', t => {
  const { add } = setup(t)
  for (const options of [[], ['B'], [null, 'B', 'C'], ['A', 'B'], ['B', ' B '],
    ['B', 'C', 'C'], ['B', 'C', 'A'], ['B', ' ']]) {
    assert.throws(() => add('multiple_choice', options), /CHECK/)
  }
  assert.throws(() => add('flashcard', ['B']), /CHECK/)
  assert.throws(() => add('unsupported'), /CHECK/)
})

test('cards and tags stay within their profile', t => {
  const { db, owner, other, add } = setup(t)
  assert.throws(() => add('flashcard', [], other), /FOREIGN KEY/)
  const id = add('flashcard')
  const tag = db.prepare("INSERT INTO card_tags VALUES (?, ?, 'SQL')")
  assert.throws(() => tag.run(other, id), /FOREIGN KEY/)
  tag.run(owner, id)
  assert.throws(() => tag.run(owner, id), /UNIQUE/)
  db.prepare('DELETE FROM cards WHERE id = ?').run(id)
  assert.equal(db.prepare('SELECT count(*) AS n FROM card_tags').get().n, 0)
})
