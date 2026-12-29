import { normalizeCategoryName } from '@learning-cards/categories'
import { studyRepository } from './study.ts'
import { csvRepository } from './csv.ts'
import { backupRepository } from './backup.ts'
import { programRepository } from './programs.ts'
import { validateCard, type Card, type CardInput } from './cards.ts'

type Binding = string | number | null

// Subset of Expo SQLiteDatabase. Call after migrate on the same connection.
export interface LibraryDatabase {
  execSync(sql: string): void
  isInTransactionSync(): boolean
  getFirstSync<T>(sql: string, ...params: Binding[]): T | null
  getAllSync<T>(sql: string, ...params: Binding[]): T[]
  runSync(sql: string, ...params: Binding[]): { changes: number }
}

export interface Category {
  id: string
  parentId: string | null
  name: string
}

type LibraryErrorCode = 'invalid-name' | 'duplicate' | 'parent-unavailable' | 'storage'

export class LibraryError extends Error {
  readonly code: LibraryErrorCode

  constructor(code: LibraryErrorCode) {
    super(code)
    this.code = code
  }
}

function isId(id: string): boolean {
  return typeof id === 'string' && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(id)
}

function safe<T>(operation: () => T): T {
  try {
    return operation()
  } catch (error) {
    if (error instanceof LibraryError) throw error
    throw new LibraryError('storage')
  }
}

// Serialize check-and-insert across connections without owning a caller's transaction.
function write<T>(db: LibraryDatabase, operation: () => T): T {
  return safe(() => {
    if (db.isInTransactionSync() ||
        db.getFirstSync<{ foreign_keys: number }>('PRAGMA foreign_keys')?.foreign_keys !== 1) {
      throw new LibraryError('storage')
    }
    db.execSync('BEGIN IMMEDIATE')
    try {
      const result = operation()
      db.execSync('COMMIT')
      return result
    } catch (error) {
      if (db.isInTransactionSync()) db.execSync('ROLLBACK')
      throw error
    }
  })
}

export type Flashcard = Card & { type: 'flashcard'; tags: string[] }

function categoryName(input: string) {
  if (typeof input !== 'string') throw new LibraryError('invalid-name')
  let name: string
  try {
    name = normalizeCategoryName(input)
  } catch {
    throw new LibraryError('invalid-name')
  }
  return name
}

export function openLibrary(db: LibraryDatabase, uuid: () => string) {
  const profileId = write(db, () => {
    const profiles = db.getAllSync<{ id: string }>('SELECT id FROM profiles LIMIT 2')
    // MVP has no profile selector. Never guess an owner in an ambiguous database.
    if (profiles.length > 1) throw new LibraryError('storage')
    const id = profiles[0]?.id ?? uuid()
    if (!isId(id)) throw new LibraryError('storage')
    if (!profiles.length) {
      const now = Date.now()
      const result = db.runSync('INSERT INTO profiles (id, created_at, updated_at) VALUES (?, ?, ?)', id, now, now)
      if (result.changes !== 1) throw new LibraryError('storage')
    }
    return id
  })

  function requireCategory(categoryId: string) {
    if (!isId(categoryId) || !db.getFirstSync(
      'SELECT 1 FROM categories WHERE profile_id = ? AND id = ?', profileId, categoryId
    )) throw new LibraryError('parent-unavailable')
  }

  function addTags(id: string, tags: readonly string[]) {
    if (!Array.isArray(tags)) throw new LibraryError('storage')
    const unique = new Set<string>()
    for (const value of tags) {
      if (typeof value !== 'string' || !value.trim() || value.includes('\0')) throw new LibraryError('storage')
      unique.add(value.trim().normalize('NFC'))
    }
    for (const tag of unique) {
      db.runSync('INSERT INTO card_tags(profile_id, card_id, tag) VALUES (?, ?, ?)', profileId, id, tag)
    }
  }

  function changeOne(sql: string, ...params: Binding[]) {
    if (db.runSync(sql, ...params).changes !== 1) throw new LibraryError('storage')
  }

  return {
    profileId,
    csv: csvRepository(db, profileId, uuid, operation => write(db, operation)),
    backup: backupRepository(db, profileId, operation => write(db, operation)),
    programs: programRepository(db, profileId, uuid, operation => write(db, operation)),
    study: studyRepository(db, profileId, () => {
      const id = uuid()
      if (!isId(id)) throw new LibraryError('storage')
      return id
    }, operation => write(db, operation)),
    searchCards(query = '', categoryId: string | null = null, tag: string | null = null) {
      return safe(() => {
        if (categoryId !== null) requireCategory(categoryId)
        if (typeof query !== 'string' || query.includes('\0') ||
            (tag !== null && (typeof tag !== 'string' || !tag.trim() || tag.includes('\0')))) {
          throw new LibraryError('storage')
        }
        const key = query.trim().normalize('NFC').toLowerCase()
        const rows = db.getAllSync<Omit<Flashcard, 'wrong' | 'tags'> & { tagsJson: string }>(
          `SELECT c.id, c.category_id AS categoryId, c.type, c.term, c.answer, c.explanation,
                  c.created_at AS createdAt, c.updated_at AS updatedAt,
                  (SELECT json_group_array(t.tag) FROM card_tags t
                   WHERE t.profile_id = c.profile_id AND t.card_id = c.id) AS tagsJson
           FROM cards c WHERE c.profile_id = ? AND c.type = 'flashcard'
           AND (? IS NULL OR c.category_id = ?) ORDER BY c.created_at, c.id`,
          profileId, categoryId, categoryId
        )
        const filter = tag?.trim().normalize('NFC')
        return rows.map(({ tagsJson, ...row }): Flashcard => ({
          ...row, wrong: [], tags: JSON.parse(tagsJson)
        })).filter(card => (!filter || card.tags.includes(filter)) &&
          (!key || [card.term, card.answer, card.explanation, ...card.tags].some(value =>
            value?.normalize('NFC').toLowerCase().includes(key))))
      })
    },
    editCard(id: string, input: CardInput, tags?: readonly string[]) {
      const card = validateCard(input)
      return write(db, () => {
        if (!isId(id) || card.type !== 'flashcard') throw new LibraryError('storage')
        changeOne(`UPDATE cards SET term = ?, answer = ?, explanation = ?, updated_at = ?
                   WHERE profile_id = ? AND id = ? AND type = 'flashcard'`,
          card.term, card.answer, card.explanation, Date.now(), profileId, id)
        if (tags !== undefined) {
          db.runSync('DELETE FROM card_tags WHERE profile_id = ? AND card_id = ?', profileId, id)
          addTags(id, tags)
        }
      })
    },
    moveCard(id: string, categoryId: string) {
      return write(db, () => {
        requireCategory(categoryId)
        if (!isId(id)) throw new LibraryError('storage')
        changeOne(`UPDATE cards SET category_id = ?, updated_at = ?
                   WHERE profile_id = ? AND id = ? AND type = 'flashcard'`,
          categoryId, Date.now(), profileId, id)
      })
    },
    deleteCard(id: string) {
      return write(db, () => {
        if (!isId(id)) throw new LibraryError('storage')
        // The mandatory foreign keys reject deletion of reviewed cards.
        changeOne("DELETE FROM cards WHERE profile_id = ? AND id = ? AND type = 'flashcard'", profileId, id)
      })
    },
    editCategory(id: string, input: string, parentId: string | null) {
      const name = categoryName(input)
      return write(db, () => {
        requireCategory(id)
        if (parentId !== null) requireCategory(parentId)
        if (db.getFirstSync(
          'SELECT 1 FROM categories WHERE profile_id = ? AND parent_id IS ? AND name = ? AND id <> ?',
          profileId, parentId, name, id
        )) throw new LibraryError('duplicate')
        // category_cycle_update rejects a move to the node itself or any descendant.
        changeOne('UPDATE categories SET name = ?, parent_id = ?, updated_at = ? WHERE profile_id = ? AND id = ?',
          name, parentId, Date.now(), profileId, id)
      })
    },
    deleteCategory(id: string) {
      return write(db, () => {
        requireCategory(id)
        changeOne('DELETE FROM categories WHERE profile_id = ? AND id = ?', profileId, id)
      })
    },
    listCards(categoryId: string): Card[] {
      return safe(() => {
        requireCategory(categoryId)
        type Row = Omit<Card, 'wrong'> & { w1: string | null; w2: string | null; w3: string | null }
        const rows = db.getAllSync<Row>(
          `SELECT id, category_id AS categoryId, type, term, answer, explanation,
                  wrong_1 AS w1, wrong_2 AS w2, wrong_3 AS w3,
                  created_at AS createdAt, updated_at AS updatedAt
           FROM cards WHERE profile_id = ? AND category_id = ? ORDER BY created_at, id`,
          profileId, categoryId
        )
        return rows.map(({ w1, w2, w3, ...row }) => ({
          ...row, wrong: [w1, w2, w3].filter((value): value is string => value !== null)
        }))
      })
    },
    createCard(categoryId: string, input: CardInput, tags: readonly string[] = []): Card {
      const card = validateCard(input)
      return write(db, () => {
        requireCategory(categoryId)
        const id = uuid()
        if (!isId(id)) throw new LibraryError('storage')
        const now = Date.now()
        const [one = null, two = null, three = null] = card.wrong
        const result = db.runSync(
          `INSERT INTO cards (id, profile_id, category_id, type, term, answer, explanation,
                              wrong_1, wrong_2, wrong_3, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          id, profileId, categoryId, card.type, card.term, card.answer, card.explanation,
          one, two, three, now, now
        )
        if (result.changes !== 1) throw new LibraryError('storage')
        addTags(id, tags)
        return { ...card, wrong: [...card.wrong], id, categoryId, createdAt: now, updatedAt: now }
      })
    },
    listCategories(): Category[] {
      return safe(() => db.getAllSync<Category>(
        'SELECT id, parent_id AS parentId, name FROM categories WHERE profile_id = ? ORDER BY name, id',
        profileId
      ))
    },
    createCategory(input: string, parentId: string | null = null): Category {
      const name = categoryName(input)
      return write(db, () => {
        if (parentId !== null) requireCategory(parentId)
        if (db.getFirstSync(
          'SELECT 1 FROM categories WHERE profile_id = ? AND parent_id IS ? AND name = ?',
          profileId, parentId, name
        )) throw new LibraryError('duplicate')

        const id = uuid()
        if (!isId(id)) throw new LibraryError('storage')
        const now = Date.now()
        const result = db.runSync(
          `INSERT INTO categories (id, profile_id, parent_id, name, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?)`, id, profileId, parentId, name, now, now
        )
        if (result.changes !== 1) throw new LibraryError('storage')
        return { id, parentId, name }
      })
    }
  }
}
