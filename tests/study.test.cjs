const assert = require('node:assert/strict')
const { randomUUID } = require('node:crypto')
const { mkdtempSync, readFileSync, rmSync } = require('node:fs')
const { tmpdir } = require('node:os')
const { join } = require('node:path')
const { DatabaseSync } = require('node:sqlite')
const { test } = require('node:test')
const { openLibrary } = require('../packages/storage/src/library.ts')
const { migrate } = require('../packages/storage/src/migrate.ts')
const { weeklyTarget } = require('../packages/storage/src/programs.ts')

const options = { categoryId: null, mode: 'scheduled', limit: 10 }

test('early finish retains attempts, survives rollback and cannot close a successor', t => {
  const { db, study, library, root, add } = setup(t)
  add('Q2')
  const programId = library.programs.save({ ...plan(library, root), limitValue: 2 })
  const first = study.start({ ...options, programId })
  const pending = study.submit(first, 'good')
  assert.equal(study.progress(programId).weekly, 1)
  db.exec("CREATE TRIGGER fault BEFORE UPDATE ON study_sessions BEGIN SELECT RAISE(ABORT,'fault'); END")
  assert.throws(() => study.finish(first.sessionId))
  db.exec('DROP TRIGGER fault')
  assert.deepEqual(study.resume(), pending)
  const result = { completed: 1, total: 2 }
  assert.deepEqual(study.finish(first.sessionId), result)
  assert.equal(study.resume(), null)
  assert.throws(() => study.submit(pending, 'again'))
  assert.equal(study.submit(first, 'good'), null)
  assert.equal(study.progress(programId).weekly, 1)
  const copy = library.backup.exportFile()
  library.backup.preview(copy).confirm()
  const next = study.start({ ...options, programId })
  assert.equal(next.cardId, pending.cardId)
  assert.deepEqual(study.finish(first.sessionId), result)
  assert.throws(() => study.finish(randomUUID()))
  assert.deepEqual(study.resume(), next)
  assert.equal(study.statistics().attempts, 1)
  assert.equal(study.statistics().learned, 1)
  study.submit(next, 'again')
  assert.equal(study.progress(programId).weekly, 2)
})

test('weekly answers include repeated practice and Again once per commit, from local Monday', t => {
  const sunday = new Date(2026, 11, 27, 23, 59, 59).getTime()
  t.mock.timers.enable({ apis: ['Date'], now: sunday })
  const { study, library, root } = setup(t)
  const input = { ...plan(library, root), weeklyGoal: 7, limitValue: 20 }
  assert.equal(weeklyTarget(input), 140)
  const programId = library.programs.save({ ...input, limitKind: 'minutes', limitValue: 5 })
  const timed = library.programs.list()[0]
  assert.equal(weeklyTarget(timed), 140)
  library.programs.save({ ...timed, cardsPerSession: 15 }, programId)
  library.backup.preview(library.backup.exportFile()).confirm()
  assert.equal(weeklyTarget(library.programs.list()[0]), 105)
  const settings = { ...options, mode: 'practice', programId }
  study.submit(study.start(settings), 'again')
  assert.equal(study.progress(programId).weekly, 1)
  t.mock.timers.tick(1000)
  assert.equal(study.progress(programId).weekly, 0)
  for (const rating of ['again', 'good']) {
    const question = study.start(settings)
    study.submit(question, rating)
    study.submit(question, rating)
  }
  assert.equal(study.progress(programId).weekly, 2)
  assert.equal(study.statistics().learned, 0)
})

test('cold recovery closes practice and empty sessions without synthesizing attempts', t => {
  const { study, add, open, db, library } = setup(t)
  add('Q2')
  const first = study.start({ ...options, mode: 'practice' })
  const pending = study.submit(first, 'again')
  assert.deepEqual(study.resume(), pending)
  const legacy = JSON.parse(library.backup.exportFile())
  legacy.version = 3
  delete legacy.data.study_sessions[0].planned_count
  library.backup.preview(JSON.stringify(legacy)).confirm()
  db.close()
  const cold = open()
  assert.deepEqual(cold.study.recover(), { completed: 1, total: 2 })
  assert.equal(cold.study.recover(), null)
  assert.equal(cold.study.resume(), null)
  assert.equal(cold.study.summary().unseen, 2)
  assert.equal(cold.study.statistics().attempts, 1)
  const empty = cold.study.start(options)
  assert.deepEqual(cold.study.recover(), { completed: 0, total: 2 })
  assert.deepEqual(cold.study.finish(empty.sessionId), { completed: 0, total: 2 })
  assert.equal(cold.study.statistics().attempts, 1)
  assert.equal(cold.study.start(options).total, 2)
})

test('statistics count practice separately from learned cards and group activity by local day', t => {
  const { db, study } = setup(t)
  const empty = study.statistics()
  assert.equal(empty.attempts, 0)
  assert.equal(empty.days.length, 28)
  assert.equal(empty.days.at(-1).start, new Date().setHours(0, 0, 0, 0))
  const first = study.start({ ...options, mode: 'practice' })
  study.submit(first, 'again')
  assert.equal(study.statistics().learned, 0)
  db.prepare('UPDATE review_history SET reviewed_at = ?').run(empty.days.at(-1).start - 1)
  study.submit(study.start(options), 'good')
  db.exec('UPDATE review_states SET due_at = 0')
  const report = study.statistics()
  assert.equal(report.correct, 1)
  assert.equal(report.attempts, 2)
  assert.equal(report.learned, 1)
  assert.equal(report.due, 1)
  assert.equal(report.difficult[0].name, 'Child')
  assert.equal(report.difficult[0].errors, 1)
  assert.deepEqual(report.days.map(day => day.attempts), [...Array(26).fill(0), 1, 1])
})

function plan(library, root) {
  const child = library.listCategories().find(c => c.parentId === root.id)
  return { name: 'Study', active: true, reminder: false, weekdays: 1, minute: 540, weeklyGoal: 2,
    limitKind: 'cards', limitValue: 1,
    topics: [{ categoryId: root.id, priority: 1 }, { categoryId: child.id, priority: 3 }] }
}

test('program subtrees share FSRS, honor priority and limits, retain history after removal', t => {
  const { study, library, add, root, db } = setup(t)
  add('Root', root.id)
  add('Excluded', library.createCategory('Other').id)
  const input = plan(library, root)
  const programs = library.programs
  const first = programs.save(input)
  const second = programs.save({ ...input, name: 'Second', limitValue: 5 })
  const monday = new Date(2026, 11, 28, 9)
  assert.equal(programs.nextLesson(input, monday.getTime()), new Date(2027, 0, 4, 9).getTime())
  assert.equal(programs.nextLesson({ ...input, active: false }), null)
  assert.equal(study.progress(first).total, 2)
  const question = study.start({ ...options, programId: first })
  assert.equal(question.term, 'Q1')
  assert.equal(question.total, 1)
  assert.equal(study.submit(question, 'good'), null)
  assert.equal(study.progress(first).weekly, 1)
  assert.equal(study.progress(second).weekly, 0)
  assert.equal(study.progress(second).learned, 1)
  programs.remove(first)
  assert.equal(db.prepare('SELECT count(*) AS n FROM review_history').get().n, 1)
  programs.save({ ...input, active: false }, second)
  assert.throws(() => study.start({ ...options, programId: second }))
  programs.save(input, second)
  assert.equal(study.start({ ...options, programId: second }).term, 'Root')
})

test('timed queue survives restart and restore, expires without rating remaining cards', t => {
  const { study, library, add, root, open, db } = setup(t)
  add('Root', root.id)
  const programId = library.programs.save({ ...plan(library, root), limitKind: 'minutes' })
  const first = study.start({ ...options, mode: 'practice', programId })
  assert.equal(first.total, 2)
  assert.ok(first.expiresAt > Date.now())
  const pending = study.submit(first, 'good')
  library.programs.remove(programId)
  library.backup.preview(library.backup.exportFile()).confirm()
  assert.deepEqual(open().study.resume(), pending)
  db.prepare('UPDATE study_sessions SET started_at = ?').run(Date.now() - 61000)
  assert.deepEqual(study.submitResult(pending, 'again'), { next: null, saved: false })
  assert.equal(study.submit(pending, 'again'), null)
  assert.equal(study.resume(), null)
  assert.equal(study.summary().unseen, 2)
  assert.equal(JSON.parse(library.backup.exportFile()).data.review_history.length, 1)
})

test('timed final answer is acknowledged and replay remains successful', t => {
  const { study, library, root } = setup(t)
  const programId = library.programs.save({ ...plan(library, root), limitKind: 'minutes' })
  const question = study.start({ ...options, programId })
  assert.deepEqual(study.submitResult(question, 'good'), { next: null, saved: true })
  assert.deepEqual(study.submitResult(question, 'good'), { next: null, saved: true })
  assert.equal(study.statistics().attempts, 1)
})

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

test('study preserves plain-text explanations and rejects ratings after explanation-only edits', t => {
  const { study, library, open } = setup(t)
  const first = study.start(options)
  assert.equal(first.explanation, null)
  const explanation = '**Explanation**\n    <example>'
  library.editCard(first.cardId, { type: 'flashcard', term: first.term, answer: first.answer, explanation })
  assert.throws(() => study.submit(first, 'good'))
  assert.equal(study.statistics().attempts, 0)
  const resumed = open().study
  const updated = resumed.resume()
  assert.equal(updated.explanation, explanation)
  assert.equal(updated.attemptId, first.attemptId)
  assert.equal(resumed.submit(updated, 'good'), null)
  assert.equal(resumed.statistics().attempts, 1)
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
