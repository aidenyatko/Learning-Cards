const { DatabaseSync } = require('node:sqlite')
const { randomUUID } = require('node:crypto')
const { readFileSync } = require('node:fs')
const { test } = require('node:test')
const assert = require('node:assert/strict')

const now = Date.UTC(2026, 11, 27, 19, 14, 0, 123)

function setup(t) {
  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  function migrate(name) {
    db.exec(readFileSync(`packages/storage/migrations/${name}.sql`, 'utf8'))
  }
  migrate('001_profiles_categories')
  migrate('002_cards')
  const owner = randomUUID()
  const other = randomUUID()
  const category = randomUUID()
  const card = randomUUID()
  db.prepare('INSERT INTO profiles VALUES (?,0,0),(?,0,0)').run(owner, other)
  db.prepare("INSERT INTO categories VALUES (?,?,NULL,'Test',0,0)").run(category, owner)
  db.prepare(`INSERT INTO cards (id, profile_id, category_id, type, term, answer, created_at, updated_at)
    VALUES (?, ?, ?, 'flashcard', 'Question', 'Answer', 0, 0)`).run(card, owner, category)
  migrate('003_reviews')
  assert.equal(db.prepare('PRAGMA user_version').get().user_version, 3)
  const save = db.prepare(`INSERT INTO review_states
    (profile_id, card_id, due_at, state_json, parameters_json, algorithm_version)
    VALUES (?, ?, ?, ?, ?, ?)`)
  const append = db.prepare(`INSERT INTO review_history
    (id, profile_id, card_id, reviewed_at, rating, mode, card_type, algorithm_version)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
  return {
    db, owner, other,
    state({ profile = owner, id = card, due = now, data = '{"reps":1}', params = '{}', version = 'test' } = {}) {
      save.run(profile, id, due, data, params, version)
    },
    history({ submission = randomUUID(), profile = owner, id = card, time = now,
      rating = 'good', mode = 'scheduled', type = 'flashcard', version = 'test' } = {}) {
      append.run(submission, profile, id, time, rating, mode, type, version)
    }
  }
}

test('upgrade preserves cards and indexes one due state per profile and card', t => {
  const { db, owner, state } = setup(t)
  state()
  assert.throws(() => state({ due: now + 1 }), /UNIQUE/)
  const query = 'SELECT due_at FROM review_states WHERE profile_id = ? AND due_at <= ? ORDER BY due_at'
  assert.equal(db.prepare(query).get(owner, now - 1), undefined)
  assert.equal(db.prepare(query).get(owner, now).due_at, now)
  assert.match(db.prepare('EXPLAIN QUERY PLAN ' + query).get(owner, now).detail, /review_states_by_due/)
})

test('both tables reject missing cards and cards belonging to another profile', t => {
  const { state, history, other } = setup(t)
  for (const insert of [state, history]) {
    assert.throws(() => insert({ profile: other }), /FOREIGN KEY/)
    assert.throws(() => insert({ id: randomUUID() }), /FOREIGN KEY/)
  }
})

test('submission IDs deduplicate attempts independently of timestamp and practice leaves due unchanged', t => {
  const { db, state, history } = setup(t)
  const submission = randomUUID()
  history({ submission, mode: 'practice' })
  assert.throws(() => history({ submission, mode: 'practice' }), /UNIQUE/)
  assert.equal(db.prepare('SELECT count(*) AS n FROM review_states').get().n, 0)
  state()
  for (const mode of ['new', 'scheduled', 'mistakes', 'practice']) history({ mode, rating: 'again' })
  assert.equal(db.prepare('SELECT due_at FROM review_states').get().due_at, now)
  assert.equal(db.prepare('SELECT count(*) AS n FROM review_history WHERE reviewed_at = ?').get(now).n, 5)
  assert.throws(() => db.exec('DELETE FROM cards'), /FOREIGN KEY/)
})

test('restore accepts a previous card format after an edit but rejects unknown formats', t => {
  const { db, history } = setup(t)
  db.prepare(`UPDATE cards SET type = 'multiple_choice', wrong_1 = 'B', wrong_2 = 'C',
    updated_at = ?`).run(now + 1)
  history({ type: 'flashcard', time: now })
  assert.equal(db.prepare('SELECT card_type FROM review_history').get().card_type, 'flashcard')
  assert.throws(() => history({ type: 'unknown' }), /CHECK/)
})

test('timestamps, payloads, versions and history fields are constrained', t => {
  const { state, history } = setup(t)
  for (const value of ['2026-12-27', 0.5, 8640000000000001, null]) {
    assert.throws(() => state({ due: value }), /CHECK|NOT NULL/)
    assert.throws(() => history({ time: value }), /CHECK|NOT NULL/)
  }
  for (const value of ['{', '[]', 'null']) {
    assert.throws(() => state({ data: value }), /CHECK/)
    assert.throws(() => state({ params: value }), /CHECK/)
  }
  assert.throws(() => state({ version: ' ' }), /CHECK/)
  for (const submission of ['bad', 'z'.repeat(36), randomUUID() + '\0extra']) {
    assert.throws(() => history({ submission }), /CHECK/)
  }
  for (const fields of [{ rating: 'easy' }, { mode: 'invalid' }, { version: '' }]) {
    assert.throws(() => history(fields), /CHECK/)
  }
})
