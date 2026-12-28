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

const header = 'category_path,type,term,answer,wrong_1,wrong_2,wrong_3,explanation,tags\r\n'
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

test('escaped exports support more than 128 tags per card', t => {
  const { library } = setup(t)
  const topic = library.createCategory('Root')
  library.createCard(topic.id, { type: 'flashcard', term: 'Q', answer: 'A' },
    Array.from({ length: 129 }, (_, i) => 'tag' + i))
  const other = setup(t).library
  other.csv.preview(library.csv.exportFile()).confirm()
  assert.equal(other.searchCards()[0].tags.length, 129)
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
