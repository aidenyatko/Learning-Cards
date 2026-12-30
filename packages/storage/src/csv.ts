import { formatCategoryPath, parseCategoryPath } from '@learning-cards/categories'
import { validateCard } from './cards.ts'
import type { LibraryDatabase } from './library.ts'

type IssueReason =
  | 'Неверное число полей или формат'
  | 'Можно импортировать только карточки с вопросом и ответом'
  | 'Проверьте путь, вопрос, ответ и теги'
  | 'Дубликат вопроса и ответа в теме'

const columns = ['category_path', 'type', 'term', 'answer', 'wrong_1', 'wrong_2', 'wrong_3']
const header = [...columns, 'explanation']
export const flashcardExample = [
  header.join(','),
  'Программирование > Базы данных,flashcard,Что такое транзакция?,"Группа операций, выполняемая как единое целое.",,,,Пример — перевод между счетами.',
  'Программирование > Базы данных,flashcard,Что означает commit?,Фиксация изменений в транзакции.,,,,',
  ''
].join('\r\n')
// Escaped exports carry an explicit format marker so arbitrary input apostrophes survive.
const marker = 'lc_escaped_v1'
// biome-ignore lint/suspicious/noControlCharactersInRegex: spreadsheets may trim leading controls before formulas.
const risky = /^[\s\x00-\x20]*[=+@\-＝＋＠－']|^[\t\r\n]/

function quote(value: string) {
  const safe = risky.test(value) ? "'" + value : value
  return '"' + safe.replace(/"/g, '""') + '"'
}

function parse(text: string) {
  if (text.length > 4194304 || text.includes('\0')) throw new Error('Invalid file')
  const rows: { line: number; values: string[] }[] = []
  let line = 1
  let i = text.startsWith('\uFEFF') ? 1 : 0
  function newline() {
    if (text[i] === '\r' && text[i + 1] === '\n') i++
    i++
    line++
  }
  while (i < text.length) {
    const start = line
    const values: string[] = []
    do {
      if (values.length >= 10) throw new Error('Too many columns')
      const quoted = text[i] === '"'
      if (quoted) i++
      const begin = i
      while (i < text.length) {
        if (text[i] === '"') {
          if (!quoted) throw new Error('Unexpected quote')
          if (text[i + 1] !== '"') break
          i += 2
        } else if (text[i] === '\r' || text[i] === '\n') {
          if (!quoted) break
          newline()
        } else if (text[i] === ',' && !quoted) break
        else i++
      }
      if (i - begin > 131072) throw new Error('Field too large')
      values.push(text.slice(begin, i).replace(/""/g, '"'))
      if (quoted && text[i++] !== '"') throw new Error('Missing closing quote')
      if (text[i] !== ',') break
      i++
    } while (i <= text.length)
    if (i < text.length) {
      if (text[i] !== '\n' && text[i] !== '\r') throw new Error('Invalid CSV')
      newline()
    }
    if (rows.length > 5000) throw new Error('Too many records')
    rows.push({ line: start, values })
  }
  const names = rows.shift()?.values ?? []
  if (new Set(names).size !== names.length || !columns.every(name => names.includes(name)) ||
      names.some(name => !header.includes(name) && name !== 'tags' && name !== marker)) throw new Error('Invalid header')
  return { names, rows }
}

type Transaction = <T>(fn: () => T) => T
type Topic = { id: string; parent_id: string | null; name: string }
type Entry = { category_id: string; term: string; answer: string; explanation: string | null }

export function csvRepository(db: LibraryDatabase, profile: string, uuid: () => string, transaction: Transaction) {
  function entries() {
    return db.getAllSync<Entry>(
      `SELECT category_id, term, answer, explanation
       FROM cards WHERE profile_id = ? AND type = 'flashcard' ORDER BY created_at, id`, profile)
  }
  function topics() {
    return db.getAllSync<Topic>('SELECT id, parent_id, name FROM categories WHERE profile_id = ?', profile)
  }

  function plan(text: string, commit: boolean) {
    const { names, rows } = parse(text)
    const key = (...parts: (string | null)[]) => JSON.stringify(parts)
    const ids = new Map(topics().map(t => [key(t.parent_id, t.name), t.id]))
    const seen = new Set(entries().map(c => key(c.category_id, c.term.trim(), c.answer.trim())))
    const issues: { line: number; reason: IssueReason }[] = []
    let cards = 0
    let categories = 0
    const referenced = new Set<string>()
    let tagCount = 0
    let duplicates = 0
    const now = Date.now()
    for (const { line, values } of rows) {
      const escaped = names.includes(marker)
      function get(name: string) {
        const value = values[names.indexOf(name)] ?? ''
        return escaped && value.startsWith("'") && risky.test(value.slice(1)) ? value.slice(1) : value
      }
      if (values.length !== names.length || (escaped && get(marker) !== '1')) {
        issues.push({ line, reason: 'Неверное число полей или формат' })
        continue
      }
      if (get('type') !== 'flashcard') {
        issues.push({ line, reason: 'Можно импортировать только карточки с вопросом и ответом' })
        continue
      }
      const term = get('term')
      const answer = get('answer')
      const explanation = get('explanation') || null
      let path: string[]
      let tags: string[]
      try {
        path = parseCategoryPath(get('category_path'))
        if (path.length > 128) throw new Error()
        validateCard({ type: 'flashcard', term, answer, explanation,
          wrong: columns.slice(4).map(get).filter(Boolean) })
        const raw = get('tags')
        tags = escaped && names.includes('tags') ? JSON.parse(raw) : raw.split(';').map(t => t.trim()).filter(Boolean)
        if (!Array.isArray(tags) || (!escaped && tags.length > 128) ||
            tags.some(t => typeof t !== 'string' || !t.trim() || t !== t.trim() || t.includes('\0'))) throw new Error()
      } catch {
        issues.push({ line, reason: 'Проверьте путь, вопрос, ответ и теги' })
        continue
      }
      let parent: string | null = null
      for (const name of path) {
        const identity = key(parent, name)
        let id = ids.get(identity)
        if (!id) {
          id = uuid()
          ids.set(identity, id)
          if (++categories > 5000) throw new Error('Too many topics')
          if (commit) db.runSync('INSERT INTO categories VALUES (?, ?, ?, ?, ?, ?)', id, profile, parent, name, now, now)
        }
        referenced.add(id)
        if (referenced.size > 5000) throw new Error('Too many topics')
        parent = id
      }
      const identity = key(parent, term.trim(), answer.trim())
      tagCount += tags.length
      if (tagCount > 10000) throw new Error('Too many tags')
      if (seen.has(identity)) {
        duplicates++
        issues.push({ line, reason: 'Дубликат вопроса и ответа в теме' })
        continue
      }
      seen.add(identity)
      cards++
      if (commit) {
        const id = uuid()
        db.runSync(`INSERT INTO cards(id, profile_id, category_id, type, term, answer, explanation, created_at, updated_at)
                    VALUES (?, ?, ?, 'flashcard', ?, ?, ?, ?, ?)`, id, profile, parent, term, answer, explanation, now, now)
        for (const tag of new Set(tags.map(t => t.normalize('NFC')))) {
          db.runSync('INSERT INTO card_tags VALUES (?, ?, ?)', profile, id, tag)
        }
      }
    }
    return { cards, categories, duplicates, issues }
  }

  return {
    preview(text: string) {
      const summary = transaction(() => plan(text, false))
      const snapshot = JSON.stringify(summary)
      return { ...summary, confirm: () => transaction(() => {
        const next = plan(text, true)
        if (!next.cards || next.issues.length !== next.duplicates || JSON.stringify(next) !== snapshot) {
          throw new Error('Preview expired')
        }
      }) }
    },
    exportFile() {
      return transaction(() => {
        const index = new Map(topics().map(t => [t.id, t]))
        const result = [[...header, marker].join(',')]
        let length = 0
        for (const card of entries()) {
          const names: string[] = []
          let id: string | null = card.category_id
          while (id) {
            const t: Topic | undefined = index.get(id)
            if (!t || names.length >= 128) throw new Error('Invalid path')
            names.unshift(t.name)
            id = t.parent_id
          }
          const row = [formatCategoryPath(names), 'flashcard', card.term, card.answer, '', '', '',
            card.explanation ?? '', '1'].map(quote).join(',')
          length += row.length
          if (length > 4194304) throw new Error('Too large')
          result.push(row)
        }
        const output = result.join('\r\n')
        const preview = plan(output, false)
        if (preview.issues.length !== preview.duplicates) throw new Error('Invalid export')
        return output
      })
    }
  }
}
