const assert = require('node:assert/strict')
const { randomUUID } = require('node:crypto')
const { mkdtempSync, readFileSync, rmSync } = require('node:fs')
const { tmpdir } = require('node:os')
const { join } = require('node:path')
const { DatabaseSync } = require('node:sqlite')
const { test } = require('node:test')
const { openLibrary } = require('../packages/storage/src/library.ts')
const { migrate } = require('../packages/storage/src/migrate.ts')

const options = { categoryId: null, mode: 'scheduled', limit: 10 }

function setup(t) {
  const dir = mkdtempSync(join(tmpdir(), 'lc-study-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  function open() {
    const db = new DatabaseSync(join(dir, 'db.sqlite'))
    t.after(() => { if (db.isOpen) db.close() })
    const adapter = {
      execSync: sql => db.exec(sql),
      isInTransactionSync: () => db.isTransaction,
      getFirstSync: (sql, ...args) => db.prepare(sql).get(...args) ?? null,
      getAllSync: (sql, ...args) => db.prepare(sql).all(...args),
      runSync: (sql, ...args) => db.prepare(sql).run(...args)
    }
    migrate(adapter, file => readFileSync('packages/storage/migrations/' + file, 'utf8'))
    const library = openLibrary(adapter, randomUUID)
    return { db, adapter, library, study: library.study }
  }
  const result = open()
  const { library } = result
  const root = library.createCategory('Parent')
  const child = library.createCategory('Child', root.id)
  const add = (term, id = child.id) => library.createCard(id, { type: 'flashcard', term, answer: 'Answer' })
  add('Q1')
  return { ...result, add, root, open }
}

test('restart before and after answering, concurrent connection and stale replay', t => {
  const { db, study, add, root, library, open } = setup(t)
  add('Q2')
  add('Other', library.createCategory('Other').id)
  const first = study.start({ ...options, categoryId: root.id })
  assert.equal(first.total, 2)
  db.close()
  const other = open()
  assert.deepEqual(other.study.start(options), first)
  const concurrent = open()
  const second = other.study.submit(first, 'again')
  assert.equal(second.completed, 1)
  assert.notEqual(second.attemptId, first.attemptId)
  assert.deepEqual(concurrent.study.submit(first, 'again'), second)
  assert.throws(() => concurrent.study.submit(first, 'good'))
  for (const field of ['attemptId', 'sessionId', 'cardId', 'mode']) {
    assert.throws(() => concurrent.study.submit({ ...first, [field]: randomUUID() }, 'again'))
  }
  other.db.close()
  concurrent.db.close()
  const last = open()
  assert.deepEqual(last.study.resume(), second)
  assert.equal(last.study.submit(second, 'good'), null)
  assert.equal(last.study.submit(second, 'good'), null)
  assert.equal(last.db.prepare('SELECT count(*) n FROM review_history').get().n, 2)
  assert.equal(last.db.prepare('SELECT count(*) n FROM review_states').get().n, 2)
  assert.equal(last.study.start({ ...options, categoryId: root.id }), null)
  const next = last.study.start(options)
  assert.equal(next.term, 'Other')
  assert.equal(last.study.submit(first, 'again'), null)
  assert.deepEqual(last.study.resume(), next)
})

test('rollback after history and state, retry the same UUID, recover a lost commit acknowledgement', t => {
  const { db, study, adapter } = setup(t)
  const first = study.start(options)
  for (const event of ['BEFORE INSERT ON review_states', 'BEFORE UPDATE ON study_sessions']) {
    db.exec(`CREATE TRIGGER fault ${event} BEGIN SELECT RAISE(ABORT, 'fault'); END`)
    assert.throws(() => study.submit(first, 'good'), { message: 'storage' })
    db.exec('DROP TRIGGER fault')
    assert.equal(db.prepare('SELECT * FROM review_history').get(), undefined)
    assert.equal(db.prepare('SELECT * FROM review_states').get(), undefined)
    assert.deepEqual(study.resume(), first)
  }
  const exec = adapter.execSync
  adapter.execSync = sql => {
    exec(sql)
    if (sql === 'COMMIT') throw new Error('lost acknowledgement')
  }
  assert.throws(() => study.submit(first, 'good'))
  adapter.execSync = exec
  assert.equal(study.submit(first, 'good'), null)
  assert.equal(db.prepare('SELECT id FROM review_history').get().id, first.attemptId)
  assert.equal(JSON.parse(db.prepare('SELECT state_json FROM review_states').get().state_json).reps, 1)
})

test('new, due mistakes and practice preserve a single FSRS state across sessions', t => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2026, 11, 28) })
  const { db, study } = setup(t)
  assert.deepEqual(study.summary(), { total: 1, unseen: 1, due: 0, mistakes: 0, pending: null })
  const first = study.start({ ...options, mode: 'new' })
  assert.deepEqual(study.summary().pending, first)
  study.submit(first, 'again')
  const state = () => db.prepare('SELECT * FROM review_states').get()
  const before = state()
  assert.equal(study.start(options), null)
  const practice = study.start({ ...options, mode: 'practice' })
  study.submit(practice, 'good')
  assert.deepEqual(state(), before)
  t.mock.timers.tick(60000)
  assert.deepEqual(study.summary(), { total: 1, unseen: 0, due: 1, mistakes: 1, pending: null })
  assert.equal(study.start({ ...options, mode: 'new' }), null)
  const due = study.start({ ...options, mode: 'mistakes' })
  assert.equal(due.cardId, first.cardId)
  assert.notEqual(due.attemptId, first.attemptId)
  study.submit(due, 'good')
  assert.equal(JSON.parse(state().state_json).reps, 2)
  assert.ok(state().due_at > before.due_at)
})

test('bounded queue rejects stale changes, invalid answers, invalid limits and caller transactions', t => {
  const { study, db, add } = setup(t)
  add('Q2')
  for (const limit of [0, -1, 101, 1.2]) assert.throws(() => study.start({ ...options, limit }))
  const first = study.start({ ...options, limit: 1 })
  assert.equal(first.total, 1)
  assert.throws(() => study.submit(first, 'easy'))
  db.exec('BEGIN')
  assert.throws(() => study.submit(first, 'again'))
  assert.ok(db.isTransaction)
  db.exec('ROLLBACK')
  db.prepare("UPDATE cards SET answer = 'Changed' WHERE id = ?").run(first.cardId)
  assert.throws(() => study.submit(first, 'again'))
  db.prepare('DELETE FROM cards WHERE id = ?').run(first.cardId)
  assert.equal(study.resume(), null)
  assert.notEqual(study.start(options).cardId, first.cardId)
})
