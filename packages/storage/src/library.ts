import { normalizeCategoryName } from '@learning-cards/categories'
import { validateCard, type Card, type CardInput } from './cards.ts'

type Binding = string | number | null

// Subset of Expo SQLiteDatabase. Call after migrate on the same connection.
interface LibraryDatabase {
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

  return {
    profileId,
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
    createCard(categoryId: string, input: CardInput): Card {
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
      if (typeof input !== 'string') throw new LibraryError('invalid-name')
      let name: string
      try {
        name = normalizeCategoryName(input)
      } catch {
        throw new LibraryError('invalid-name')
      }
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
