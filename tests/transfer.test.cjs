const assert = require('node:assert/strict')
const { randomUUID } = require('node:crypto')
const { readFileSync } = require('node:fs')
const { DatabaseSync } = require('node:sqlite')
const { test } = require('node:test')
const { openLibrary } = require('../packages/storage/src/library.ts')
const { migrate } = require('../packages/storage/src/migrate.ts')
const { flashcardExample } = require('../packages/storage/src/csv.ts')

test('offline example imports only on confirmation and round-trips as plain flashcards', t => {
  const { library } = setup(t)
  assert.equal(typeof flashcardExample, 'string')
  assert.doesNotMatch(flashcardExample, /tags|multiple_choice/i)
  const preview = library.csv.preview(flashcardExample)
  assert.deepEqual(library.listCategories(), [])
  assert.equal(preview.cards, 2)
  assert.deepEqual(preview.issues, [])
  preview.confirm()
  const other = setup(t).library
  other.csv.preview(library.csv.exportFile()).confirm()
  assert.equal(other.searchCards('транзакция').length, 1)
  assert.equal(other.searchCards('commit').length, 1)
  assert.deepEqual(other.searchCards().map(card => card.tags), [[], []])
})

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

const header = 'category_path,type,term,answer,wrong_1,wrong_2,wrong_3,explanation,tags\r\n'

function sampleProgram(categoryId) {
  return {
    name: 'Утро', active: true, reminder: true, weekdays: 31, minute: 510, weeklyGoal: 3,
    limitKind: 'cards', limitValue: 10, cardsPerSession: 20, topics: [{ categoryId, priority: 2 }]
  }
}

test('overlapping programs keep independent schedules, reject foreign topics and leave cards intact', t => {
  const { library, db } = setup(t)
  const category = library.createCategory('A').id
  const child = library.createCategory('B', category).id
  library.createCard(child, { type: 'flashcard', term: 'Question', answer: 'Answer' })
  const programs = library.programs
  const input = sampleProgram(category)
  const id = programs.save(input)
  const other = { ...input, name: 'Вечер', minute: 1200, limitKind: 'minutes',
    topics: [...input.topics, { categoryId: child, priority: 3 }] }
  const second = programs.save(other)
  programs.save({ ...input, active: false }, id)
  const expected = [{ ...input, id, active: false }, { ...other, id: second }]
  assert.deepEqual(programs.list(), expected)
  const owner = randomUUID()
  const foreign = randomUUID()
  db.prepare('INSERT INTO profiles VALUES (?,0,0)').run(owner)
  db.prepare("INSERT INTO categories VALUES (?,?,NULL,'Other',0,0)").run(foreign, owner)
  for (const invalid of [
    { cardsPerSession: 0 }, { cardsPerSession: 101 }, { cardsPerSession: 1.5 },
    { name: ' ' }, { weekdays: 128 }, { minute: -1 }, { active: 1 }, { limitKind: 'other' },
    { weeklyGoal: 0 }, { limitValue: 1.5 }, { topics: [] }, { topics: [...input.topics, ...input.topics] },
    { topics: [...input.topics, { categoryId: foreign, priority: 1 }] }
  ]) {
    assert.throws(() => programs.save({ ...input, ...invalid }, id))
    assert.deepEqual(programs.list(), expected)
  }
  programs.remove(id)
  assert.throws(() => programs.save(input, id))
  assert.throws(() => programs.remove(id))
  assert.deepEqual(programs.list(), expected.slice(1))
  assert.equal(library.listCards(child).length, 1)
})

test('same-ID restore requires consent reset after preview validation and before replacement', t => {
  const { library } = setup(t)
  const input = { ...sampleProgram(library.createCategory('Topic').id), reminder: true }
  const id = library.programs.save(input)
  const file = library.backup.exportFile()
  const stale = library.backup.preview(file)
  library.programs.save({ ...input, name: 'Existing' }, id)
  let consent = [id]
  let fail = true
  function reset() {
    if (fail) {
      fail = false
      throw new Error('KV write failed')
    }
    consent = []
  }
  assert.throws(() => stale.confirm(reset))
  assert.equal(fail, true)
  const preview = library.backup.preview(file)
  assert.throws(() => preview.confirm(reset), /storage/)
  assert.equal(fail, false)
  assert.deepEqual(consent, [id])
  assert.equal(library.programs.list()[0].name, 'Existing')
  preview.confirm(reset)
  assert.deepEqual(consent, [])
  assert.deepEqual(library.programs.list(), [{ ...input, id }])
})

test('program backups restore across devices, invalidate stale previews and accept original v1', t => {
  const source = setup(t).library
  const dest = setup(t).library
  const input = sampleProgram(source.createCategory('Topic').id)
  const id = source.programs.save(input)
  const text = source.backup.exportFile()
  const preview = dest.backup.preview(text)
  assert.equal(preview.programs, 1)
  preview.confirm()
  assert.deepEqual(dest.programs.list(), [{ ...input, id }])
  const stale = dest.backup.preview(text)
  dest.programs.save({ ...input, name: 'Updated' }, id)
  assert.throws(() => stale.confirm())
  const original = dest.backup.exportFile()
  for (const mutate of [
    x => { x.version = 1 },
    x => { x.data.study_programs[0].minute = 1440 },
    x => { x.data.study_programs[0].weekdays = 0 },
    x => { x.data.program_topics = [] },
    x => { x.data.program_topics[0].priority = 4 },
    x => { x.data.program_topics[0].profile_id = randomUUID() },
    x => { x.data.program_topics[0].category_id = randomUUID() }
  ]) {
    const bad = JSON.parse(text)
    mutate(bad)
    assert.throws(() => dest.backup.preview(JSON.stringify(bad)))
    assert.equal(dest.backup.exportFile(), original)
  }
  const legacy = JSON.parse(text)
  delete legacy.data.study_programs[0].cards_per_session
  legacy.version = 1
  delete legacy.data.program_runs
  const v2 = JSON.stringify({ ...legacy, version: 2 })
  assert.equal(dest.backup.preview(v2).programs, 1)
  delete legacy.data.study_programs
  delete legacy.data.program_topics
  dest.backup.preview(JSON.stringify(legacy)).confirm()
  assert.deepEqual(dest.programs.list(), [])
  assert.equal(dest.listCategories()[0].id, input.topics[0].categoryId)
})

const row = 'Root > Child,flashcard,"=2+2, ""text""\nnext",answer,,,,why,a;b'

test('CSV preview, duplicate lines, quoting, formulas, round trip and stale confirmation', t => {
  const { library } = setup(t)
  const preview = library.csv.preview(header + row + '\n' + row)
  assert.equal(preview.cards, 1)
  assert.equal(preview.categories, 2)
  assert.equal(preview.issues[0].line, 4)
  assert.equal(preview.duplicates, 1)
  assert.equal(library.listCategories().length, 0)
  preview.confirm()
  assert.throws(preview.confirm)
  const output = library.csv.exportFile()
  assert.ok(output.includes('"\'=2+2'))
  const other = setup(t).library
  other.csv.preview(output).confirm()
  assert.equal(other.csv.exportFile(), output)
  assert.equal(other.searchCards()[0].term, '=2+2, "text"\nnext')
})

test('CSV feedback describes supported flashcards and rejects mixed imports atomically', t => {
  const { library } = setup(t)
  const unsupported = 'A,multiple_choice,x,y,,,,,'
  const reason = 'Можно импортировать только карточки с вопросом и ответом'
  const original = library.backup.exportFile()
  for (const text of [header + unsupported, header + row + '\n' + unsupported,
    header.trimEnd() + ',lc_escaped_v1\nA,flashcard,q,a,,,,,[],1\n' + unsupported + '[],1']) {
    const preview = library.csv.preview(text)
    assert.deepEqual(preview.issues.map(issue => issue.reason), [reason])
    assert.throws(preview.confirm)
    assert.equal(library.backup.exportFile(), original)
  }
  const invalid = library.csv.preview(header + 'A,flashcard,x,,,,,,')
  assert.equal(invalid.issues[0].reason, 'Проверьте путь, вопрос, ответ и теги')
  library.csv.preview(header + row).confirm()
  assert.equal(library.listCategories().length, 2)
})

test('invalid rows and late failure do not write partial data', t => {
  const { library, db } = setup(t)
  for (const invalid of ['A,multiple_choice,x,y,,,,,', 'A>,flashcard,x,y,,,,,', 'bad']) {
    const preview = library.csv.preview(header + row + '\n' + invalid)
    assert.equal(preview.issues[0].line, 4)
    assert.throws(preview.confirm)
  }
  for (const input of ['wrong', header + '"', header + 'a'.repeat(131073)]) {
    assert.throws(() => library.csv.preview(input))
  }
  const valid = library.csv.preview(header + row)
  db.exec("CREATE TRIGGER fault BEFORE INSERT ON card_tags BEGIN SELECT RAISE(ABORT,'fault'); END")
  assert.throws(valid.confirm)
  assert.equal(library.listCategories().length, 0)
})

test('legacy escaped tags survive backup but stay out of MVP CSV', t => {
  const { library } = setup(t)
  const tags = Array.from({ length: 129 }, (_, i) => 'legacyTag' + i)
  const legacy = header.trimEnd() + ',lc_escaped_v1\r\nRoot,flashcard,Q,A,,,,,"' +
    JSON.stringify(tags).replaceAll('"', '""') + '",1'
  library.csv.preview(legacy).confirm()
  const output = library.csv.exportFile()
  assert.doesNotMatch(output, /tags|legacyTag/i)
  assert.equal(output.split('\r\n')[0], flashcardExample.split('\r\n')[0] + ',lc_escaped_v1')
  const other = setup(t).library
  other.csv.preview(output).confirm()
  assert.deepEqual(other.searchCards()[0].tags, [])
  other.backup.preview(library.backup.exportFile()).confirm()
  assert.deepEqual(new Set(other.searchCards()[0].tags), new Set(tags))
})

function active(t) {
  const { library } = setup(t)
  library.csv.preview(header + row + '\n' + row.replace('next', 'second')).confirm()
  const item = library.study.start({ mode: 'scheduled', limit: 5, categoryId: null })
  const pending = library.study.submit(item, 'again')
  return { pending, file: library.backup.exportFile() }
}

test('versioned backup restores active attempts and preserves the device profile', t => {
  const { pending, file } = active(t)
  const { library, db } = setup(t)
  library.createCategory('Original')
  const original = library.backup.exportFile()
  const preview = library.backup.preview(file)
  assert.equal(preview.reviews, 1)
  assert.equal(library.backup.exportFile(), original)
  db.exec("CREATE TRIGGER fault BEFORE INSERT ON study_items BEGIN SELECT RAISE(ABORT,'fault'); END")
  assert.throws(preview.confirm)
  assert.equal(library.backup.exportFile(), original)
  db.exec('DROP TRIGGER fault')
  preview.confirm()
  assert.deepEqual(library.study.resume(), pending)
  assert.equal(library.study.submit(pending, 'good'), null)
  assert.equal(JSON.parse(library.backup.exportFile()).data.review_history.length, 2)
  assert.equal(db.prepare('SELECT id FROM profiles').get().id, library.profileId)
})

test('invalid backups fail closed before confirmation', t => {
  const { file } = active(t)
  const { library } = setup(t)
  for (const mutate of [
    x => { x.version++ },
    x => { x.data.study_sessions[0].planned_count = 1 },
    x => { x.data.study_sessions[0].planned_count = 101 },
    x => { x.data.categories[0].parent_id = x.data.categories[1].id },
    x => { x.data.cards[0].profile_id = randomUUID() },
    x => { x.data.cards[0].category_id = randomUUID() },
    x => { x.data.cards[0].term = 42 },
    x => { x.data.review_states[0].due_at++ },
    x => { x.data.study_items[0].attempt_id = randomUUID() }
  ]) {
    const bad = JSON.parse(file)
    mutate(bad)
    assert.throws(() => library.backup.preview(JSON.stringify(bad)))
  }
  assert.equal(library.listCategories().length, 0)
})

test('restore rejects changed destination and consumed preview even for identical backups', t => {
  const { library } = setup(t)
  const file = library.backup.exportFile()
  const preview = library.backup.preview(file)
  preview.confirm()
  assert.throws(preview.confirm)
  const stale = library.backup.preview(file)
  library.createCategory('New')
  assert.throws(stale.confirm)
  assert.equal(library.listCategories()[0].name, 'New')
})
