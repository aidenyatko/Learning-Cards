import { normalizeCategoryName } from '@learning-cards/categories'
import { validateCard } from './cards.ts'
import type { LibraryDatabase } from './library.ts'
import { maxPrograms, maxTopics, programName } from './programs.ts'
import { algorithm, schedule, type Memory } from './schedule.ts'

// Only this fixed schema supplies SQL identifiers.
const columns = {
  profiles: 'id created_at updated_at',
  categories: 'id profile_id parent_id name created_at updated_at',
  cards: 'id profile_id category_id type term answer explanation wrong_1 wrong_2 wrong_3 created_at updated_at',
  card_tags: 'profile_id card_id tag',
  review_history: 'id profile_id card_id reviewed_at rating mode card_type algorithm_version',
  review_states: 'profile_id card_id due_at state_json parameters_json algorithm_version',
  study_sessions: 'profile_id id started_at finished_at planned_count',
  study_items: 'profile_id session_id attempt_id card_id position mode',
  study_programs: 'id profile_id name active reminder weekdays minute weekly_goal limit_kind limit_value created_at updated_at cards_per_session',
  program_topics: 'profile_id program_id category_id priority',
  program_runs: 'profile_id session_id program_id duration'
}
type Table = keyof typeof columns
type Row = Record<string, string | number | null>
type Data = Record<Table, Row[]>
const tables = Object.keys(columns) as Table[]
const nullable = new Set(['parent_id', 'explanation', 'wrong_1', 'wrong_2', 'wrong_3', 'finished_at'])
const integerFields = new Set(['position', 'active', 'reminder', 'weekdays', 'minute', 'weekly_goal', 'limit_value', 'priority'])
const version = 4
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/

function check(value: unknown): asserts value {
  if (!value) throw new Error('Invalid backup')
}

function decode(text: string): Data {
  check(text.length <= 4194304)
  let depth = 0
  let string = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (string && ch === '\\') i++
    else if (ch === '"') string = !string
    else if (!string && (ch === '[' || ch === '{')) check(++depth <= 4)
    else if (!string && (ch === ']' || ch === '}')) depth--
  }
  const payload = JSON.parse(text)
  check([1, 2, 3, version].includes(payload.version) && Object.keys(payload).length === 2)
  const data: Data = payload.data
  if (payload.version < 3) {
    check(!Object.keys(data).includes('program_runs'))
    data.program_runs = []
  }
  if (payload.version === 1) {
    check(Object.keys(data).length === tables.length - 2)
    data.study_programs = []
    data.program_topics = []
  }
  check(Object.keys(data).length === tables.length)
  const owner = data.profiles[0]?.id
  check(data.profiles.length === 1)
  for (const table of tables) {
    const fields = columns[table].split(' ')
    check(Array.isArray(data[table]) && data[table].length <= 30000)
    for (const row of data[table]) {
      if (table === 'study_sessions' && payload.version < 4) {
        check(!Object.keys(row).includes('planned_count'))
        row.planned_count = 0
      }
      if (table === 'study_programs' && payload.version < 4) {
        check(!Object.keys(row).includes('cards_per_session'))
        row.cards_per_session = 20
      }
      check(Object.keys(row).length === fields.length)
      for (const field of fields) {
        const value = row[field]
        if (value === null && nullable.has(field)) continue
        if (table === 'program_runs' && field === 'program_id' && value === null) continue
        if (field === 'planned_count' || field === 'cards_per_session') {
          const minimum = field === 'planned_count' ? 0 : 1
          check(typeof value === 'number' && Number.isInteger(value) && value >= minimum && value <= 100)
          continue
        }
        if (field.endsWith('_at') || integerFields.has(field) || field === 'duration') {
          check(typeof value === 'number' && Number.isSafeInteger(value) && Math.abs(value) <= 8640000000000000)
        } else {
          check(typeof value === 'string' && !value.includes('\0') && value.length <= 131072)
          if (field === 'id' || field.endsWith('_id')) check(uuid.test(value))
          if (field === 'profile_id') check(value === owner)
          if (field === 'name') check((table === 'study_programs' ? programName(value) : normalizeCategoryName(value)) === value)
          if (field === 'tag') check(value.trim() === value && value !== '' && value.normalize('NFC') === value)
          if (field === 'type' || field === 'card_type') check(value === 'flashcard')
          if (field === 'algorithm_version') check(value === algorithm)
        }
      }
    }
  }
  check(data.study_programs.length <= maxPrograms)
  const topicCounts = new Map<unknown, number>()
  for (const row of data.program_topics) {
    topicCounts.set(row.program_id, (topicCounts.get(row.program_id) ?? 0) + 1)
  }
  for (const row of data.study_programs) {
    const total = topicCounts.get(row.id) ?? 0
    check(total > 0 && total <= maxTopics)
  }
  for (const row of data.cards) {
    validateCard({ type: 'flashcard', term: String(row.term), answer: String(row.answer),
      explanation: row.explanation as string | null })
    check(row.wrong_1 === null && row.wrong_2 === null && row.wrong_3 === null)
  }

  // Parent-first order also detects orphans and cycles without recursion.
  const children = new Map<unknown, Row[]>()
  for (const row of data.categories) {
    const group = children.get(row.parent_id) ?? []
    group.push(row)
    children.set(row.parent_id, group)
  }
  const ordered = children.get(null) ?? []
  for (const row of ordered) {
    check(ordered.length <= data.categories.length)
    for (const child of children.get(row.id) ?? []) ordered.push(child)
  }
  check(ordered.length === data.categories.length)
  data.categories = ordered

  const histories = new Map(data.review_history.map(h => [h.id, h]))
  const states = new Map<unknown, Memory>()
  for (const h of data.review_history) {
    if (h.mode !== 'practice') {
      check(h.rating === 'good' || h.rating === 'again')
      states.set(h.card_id, schedule(states.get(h.card_id) ?? null, h.rating, Number(h.reviewed_at)))
    }
  }
  for (const row of data.review_states) {
    const expected = states.get(row.card_id)
    check(expected && row.state_json === expected.state_json && row.due_at === expected.due_at &&
      row.parameters_json === expected.parameters_json)
    states.delete(row.card_id)
  }
  check(states.size === 0)
  const finished = new Set(data.study_sessions.filter(s => s.finished_at !== null).map(s => s.id))
  const pending = new Set<unknown>()
  const counts = new Map<Row['id'], number>()
  for (const item of data.study_items.slice().sort((a, b) => Number(a.position) - Number(b.position))) {
    const session = item.session_id
    check(session !== undefined)
    counts.set(session, (counts.get(session) ?? 0) + 1)
    const history = histories.get(item.attempt_id)
    if (history) {
      check(!pending.has(item.session_id) && history.card_id === item.card_id && history.mode === item.mode)
      histories.delete(item.attempt_id)
    } else {
      check(!finished.has(item.session_id))
      pending.add(item.session_id)
    }
  }
  for (const session of data.study_sessions) {
    check(session.id !== undefined)
    const count = counts.get(session.id) ?? 0
    if (payload.version < 4) session.planned_count = count
    check(count <= 100 && Number(session.planned_count) >= count)
  }
  check(histories.size === 0)
  return data
}

export function backupRepository(db: LibraryDatabase, profile: string, transaction: <T>(fn: () => T) => T) {
  function replace(data: Data) {
    // Keep the device's single profile binding. IDs of all owned objects remain stable.
    for (const table of tables.slice(1).reverse()) {
      db.runSync(`DELETE FROM ${table} WHERE profile_id = ?`, profile)
    }
    const source = data.profiles[0]
    check(source)
    db.runSync('UPDATE profiles SET created_at = ?, updated_at = ? WHERE id = ?',
      Number(source.created_at), Number(source.updated_at), profile)
    for (const table of tables.slice(1)) {
      const fields = columns[table].split(' ')
      const sql = `INSERT INTO ${table} (${fields.join(',')}) VALUES (${fields.map(() => '?').join(',')})`
      for (const row of data[table]) {
        const values = fields.map(key => {
          const value = key === 'profile_id' ? profile : row[key]
          check(value !== undefined)
          return value
        })
        check(db.runSync(sql, ...values).changes === 1)
      }
    }
    check(!db.getFirstSync('PRAGMA foreign_key_check'))
  }

  function snapshot() {
    const data = {} as Data
    for (const table of tables) {
      const field = table === 'profiles' ? 'id' : 'profile_id'
      data[table] = db.getAllSync<Row>(`SELECT * FROM ${table} WHERE ${field} = ? ORDER BY rowid`, profile)
    }
    return JSON.stringify({ version, data })
  }

  return {
    exportFile() {
      return transaction(() => {
        const text = snapshot()
        decode(text)
        return text
      })
    },
    preview(text: string) {
      const { data, original } = transaction(() => {
        const data = decode(text)
        const original = snapshot()
        db.execSync('SAVEPOINT validate_backup')
        replace(data)
        db.execSync('ROLLBACK TO validate_backup; RELEASE validate_backup')
        return { data, original }
      })
      let used = false
      return {
        cards: data.cards.length, categories: data.categories.length, reviews: data.review_history.length,
        programs: data.study_programs.length,
        confirm: (beforeReplace?: () => void) => {
          transaction(() => {
            check(!used && snapshot() === original)
            beforeReplace?.()
            replace(data)
          })
          used = true
        }
      }
    }
  }
}
