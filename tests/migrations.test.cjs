const { DatabaseSync } = require('node:sqlite')
const { randomUUID } = require('node:crypto')
const { mkdtempSync, readFileSync, rmSync } = require('node:fs')
const { tmpdir } = require('node:os')
const { join } = require('node:path')
const { test } = require('node:test')
const assert = require('node:assert/strict')
const { migrate } = require('../packages/storage/src/migrate.ts')

const loadSql = file => readFileSync(join('packages/storage/migrations', file), 'utf8')

function open(t, path = ':memory:') {
  const db = new DatabaseSync(path, { enableForeignKeyConstraints: false })
  t.after(() => { if (db.isOpen) db.close() })
  const port = {
    execSync: sql => db.exec(sql),
    getFirstSync: sql => db.prepare(sql).get() ?? null,
    isInTransactionSync: () => db.isTransaction
  }
  return { db, port }
}

function setupV2(t) {
  const result = open(t)
  result.db.exec(loadSql('001_profiles_categories.sql'))
  result.db.exec(loadSql('002_cards.sql'))
  return result
}

test('fresh install and reopen preserve data and re-enable foreign keys without replaying SQL', t => {
  const dir = mkdtempSync(join(tmpdir(), 'learning-cards-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const file = join(dir, 'db.sqlite')
  const first = open(t, file)
  migrate(first.port, loadSql)
  const id = randomUUID()
  first.db.prepare('INSERT INTO profiles VALUES (?,0,0)').run(id)
  first.db.close()

  const { db, port } = open(t, file)
  assert.equal(port.getFirstSync('PRAGMA foreign_keys').foreign_keys, 0)
  migrate(port, () => assert.fail('No pending migration'))
  assert.equal(port.getFirstSync('PRAGMA foreign_keys').foreign_keys, 1)
  assert.equal(port.getFirstSync('PRAGMA user_version').user_version, 7)
  assert.equal(port.getFirstSync('SELECT id FROM profiles').id, id)
  assert.equal(port.getFirstSync('SELECT count(*) AS n FROM review_history').n, 0)
  db.close()
})

test('version 2 loads migrations 003 through 007 and retains existing cards', t => {
  const { db, port } = setupV2(t)
  const owner = randomUUID()
  const category = randomUUID()
  const card = randomUUID()
  db.prepare('INSERT INTO profiles VALUES (?,0,0)').run(owner)
  db.prepare("INSERT INTO categories VALUES (?,?,NULL,'Test',0,0)").run(category, owner)
  db.prepare(`INSERT INTO cards (id, profile_id, category_id, type, term, answer, created_at, updated_at)
    VALUES (?, ?, ?, 'flashcard', 'Question', 'Answer', 0, 0)`).run(card, owner, category)
  migrate(port, file => {
    assert.ok(['003_reviews.sql', '004_study.sql', '005_programs.sql', '006_program_runs.sql', '007_session_plan.sql'].includes(file))
    return loadSql(file)
  })
  assert.equal(port.getFirstSync('PRAGMA user_version').user_version, 7)
  assert.equal(port.getFirstSync('SELECT id FROM cards').id, card)
  assert.equal(port.getFirstSync('PRAGMA foreign_key_check'), null)
})

test('version 6 preserves an open queue and defaults the independent timed goal to 20', t => {
  const { db, port } = setupV2(t)
  for (const file of ['003_reviews.sql', '004_study.sql', '005_programs.sql', '006_program_runs.sql']) {
    db.exec(loadSql(file))
  }
  const owner = randomUUID()
  const category = randomUUID()
  const program = randomUUID()
  const session = randomUUID()
  db.prepare('INSERT INTO profiles VALUES (?,0,0)').run(owner)
  db.prepare("INSERT INTO categories VALUES (?,?,NULL,'Study',0,0)").run(category, owner)
  db.prepare("INSERT INTO study_programs VALUES (?,?,'Morning',1,0,31,540,7,'minutes',5,0,0)").run(program, owner)
  db.prepare('INSERT INTO program_topics VALUES (?,?,?,1)').run(owner, program, category)
  db.prepare('INSERT INTO study_sessions VALUES (?,?,1000,NULL)').run(owner, session)
  db.prepare('INSERT INTO program_runs VALUES (?,?,?,5)').run(owner, session, program)
  for (const position of [0, 1]) {
    const card = randomUUID()
    db.prepare(`INSERT INTO cards (id, profile_id, category_id, type, term, answer, created_at, updated_at)
      VALUES (?, ?, ?, 'flashcard', ?, 'Answer', 0, 0)`).run(card, owner, category, 'Q' + position)
    db.prepare("INSERT INTO study_items VALUES (?,?,?,?,?,'new')").run(owner, session, randomUUID(), card, position)
  }
  migrate(port, file => {
    assert.equal(file, '007_session_plan.sql')
    return loadSql(file)
  })
  const queue = port.getFirstSync('SELECT * FROM study_sessions')
  assert.equal(queue.id, session)
  assert.equal(queue.planned_count, 2)
  assert.equal(queue.finished_at, null)
  const timed = port.getFirstSync('SELECT * FROM study_programs')
  assert.equal(timed.cards_per_session, 20)
  assert.equal(timed.weekly_goal, 7)
  assert.equal(timed.limit_value, 5)
  assert.equal(port.getFirstSync('SELECT count(*) AS n FROM study_items').n, 2)
  assert.equal(port.getFirstSync('PRAGMA foreign_key_check'), null)
})

test('a conflict halfway through 003 rolls back DDL and leaves version 2 retryable', t => {
  const { db, port } = setupV2(t)
  db.exec('CREATE TABLE review_history (id TEXT)')
  assert.throws(() => migrate(port, loadSql), /review_history already exists/)
  assert.equal(db.isTransaction, false)
  assert.equal(port.getFirstSync('PRAGMA user_version').user_version, 2)
  assert.equal(port.getFirstSync("SELECT name FROM sqlite_schema WHERE name='review_states'"), null)
  db.exec('DROP TABLE review_history')
  migrate(port, loadSql)
  assert.equal(port.getFirstSync('PRAGMA user_version').user_version, 7)
})

test('unknown schema versions are never upgraded or downgraded', t => {
  const { db, port } = open(t)
  for (const version of [-1, 8]) {
    db.exec(`PRAGMA user_version = ${version}`)
    assert.throws(() => migrate(port, assert.fail), /Unsupported SQLite schema version/)
    assert.equal(port.getFirstSync('PRAGMA user_version').user_version, version)
  }
})

test('the runner respects caller transactions and rejects incomplete migration scripts', t => {
  const { db, port } = open(t)
  db.exec('BEGIN')
  assert.throws(() => migrate(port, loadSql), /inside a transaction/)
  assert.equal(db.isTransaction, true)
  db.exec('ROLLBACK')
  for (const sql of ['BEGIN; PRAGMA user_version = 1', 'SELECT 1']) {
    assert.throws(() => migrate(port, () => sql), /did not commit/)
    assert.equal(db.isTransaction, false)
    assert.equal(port.getFirstSync('PRAGMA user_version').user_version, 0)
  }
})
