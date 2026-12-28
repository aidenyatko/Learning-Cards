import type { LibraryDatabase } from './library.ts'
import { algorithm, schedule, type Answer, type Memory } from './schedule.ts'

export type Mode = 'scheduled' | 'new' | 'mistakes' | 'practice'
export interface StudyOptions {
  categoryId: string | null
  mode: Mode
  limit: number
}

export interface Question {
  sessionId: string
  cardId: string
  attemptId: string
  term: string
  answer: string
  mode: Mode
  total: number
  completed: number
}

type Transaction = <T>(operation: () => T) => T

const lastRating = `(SELECT rating FROM review_history h
  WHERE h.profile_id = c.profile_id AND h.card_id = c.id AND h.mode <> 'practice'
  ORDER BY h.reviewed_at DESC, h.rowid DESC LIMIT 1)`

export interface StudySummary {
  total: number
  due: number
  unseen: number
  mistakes: number
}

export function studyRepository(db: LibraryDatabase, profile: string, uuid: () => string, transaction: Transaction) {
  function writeOne(sql: string, ...values: (string | number)[]) {
    if (db.runSync(sql, ...values).changes !== 1) throw new Error('Incomplete study write')
  }

  function current(): Question | null {
    // Count the surviving items, including answers already committed before a restart.
    return db.getFirstSync<Question>(
      `WITH queue AS (
         SELECT i.*, h.id AS answered
         FROM study_sessions s
         JOIN study_items i ON i.session_id = s.id AND i.profile_id = s.profile_id
         LEFT JOIN review_history h ON h.id = i.attempt_id AND h.profile_id = i.profile_id
           AND h.card_id = i.card_id
         WHERE s.profile_id = ? AND s.finished_at IS NULL
       )
       SELECT q.session_id AS sessionId, q.card_id AS cardId, q.attempt_id AS attemptId,
              c.term, c.answer, q.mode,
              (SELECT count(*) FROM queue) AS total,
              (SELECT count(answered) FROM queue) AS completed
       FROM queue q JOIN cards c ON c.profile_id = q.profile_id AND c.id = q.card_id
       WHERE q.answered IS NULL AND c.type = 'flashcard'
       ORDER BY q.position LIMIT 1`, profile)
  }

  const finish = 'UPDATE study_sessions SET finished_at = ? WHERE profile_id = ? AND finished_at IS NULL'

  function candidates({ categoryId, mode, limit }: StudyOptions, now: number) {
    if (!['scheduled', 'new', 'mistakes', 'practice'].includes(mode) ||
        !Number.isInteger(limit) || limit < 1 || limit > 100) throw new Error('Invalid study options')
    // Scheduled sessions include unseen cards only after due cards. Mistakes respect FSRS due dates.
    return db.getAllSync<{ id: string; due_at: number | null }>(
      `WITH RECURSIVE topics(id) AS (
         SELECT id FROM categories WHERE profile_id = ? AND id = ?
         UNION
         SELECT c.id FROM categories c JOIN topics t ON c.parent_id = t.id WHERE c.profile_id = ?
       )
       SELECT c.id, r.due_at FROM cards c
       LEFT JOIN review_states r ON r.profile_id = c.profile_id AND r.card_id = c.id
       WHERE c.profile_id = ? AND c.type = 'flashcard'
         AND (? IS NULL OR c.category_id IN (SELECT id FROM topics))
         AND CASE ?
           WHEN 'practice' THEN 1
           WHEN 'scheduled' THEN r.due_at IS NULL OR r.due_at <= ?
           WHEN 'new' THEN r.due_at IS NULL
           WHEN 'mistakes' THEN r.due_at <= ? AND ${lastRating} = 'again'
         END
       ORDER BY r.due_at IS NULL, r.due_at, c.created_at, c.id LIMIT ?`,
      profile, categoryId, profile, profile, categoryId, mode, now, now, limit)
  }

  return {
    summary() {
      return transaction(() => {
        const now = Date.now()
        const result = db.getFirstSync<StudySummary>(
          `SELECT count(*) AS total,
             count(CASE WHEN r.due_at <= ? THEN 1 END) AS due,
             count(CASE WHEN r.due_at IS NULL THEN 1 END) AS unseen,
             count(CASE WHEN r.due_at <= ? AND ${lastRating} = 'again' THEN 1 END) AS mistakes
           FROM cards c LEFT JOIN review_states r ON r.profile_id = c.profile_id AND r.card_id = c.id
           WHERE c.profile_id = ? AND c.type = 'flashcard'`, now, now, profile)
        if (!result) throw new Error('Missing summary')
        return { ...result, pending: current() }
      })
    },

    resume: () => transaction(current),

    start(options: StudyOptions) {
      return transaction(() => {
        const pending = current()
        if (pending) return pending
        const now = Date.now()
        // A paused session may have lost its last unanswered card through deletion.
        db.runSync(finish, now, profile)
        const cards = candidates(options, now)
        if (!cards.length) return null
        const session = uuid()
        writeOne('INSERT INTO study_sessions(profile_id, id, started_at) VALUES (?, ?, ?)', profile, session, now)
        cards.forEach(({ id, due_at }, position) => {
          const attempt = uuid()
          if (db.getFirstSync('SELECT 1 FROM review_history WHERE id = ?', attempt)) {
            throw new Error('Attempt already used')
          }
          const mode = options.mode === 'scheduled' && due_at === null ? 'new' : options.mode
          writeOne(`INSERT INTO study_items(profile_id, session_id, attempt_id, card_id, position, mode)
                      VALUES (?, ?, ?, ?, ?, ?)`, profile, session, attempt, id, position, mode)
        })
        return current()
      })
    },

    submit(question: Question, rating: Answer) {
      return transaction(() => {
        const { attemptId, sessionId, cardId, mode } = question
        const saved = db.getFirstSync<{ rating: Answer }>(
          `SELECT h.rating FROM review_history h
           JOIN study_items i ON h.id = i.attempt_id AND h.profile_id = i.profile_id AND h.card_id = i.card_id
           WHERE h.profile_id = ? AND h.id = ? AND i.session_id = ? AND h.card_id = ? AND h.mode = ?`,
          profile, attemptId, sessionId, cardId, mode)
        const pending = current()
        if (saved) {
          if (saved.rating !== rating) throw new Error('Conflicting answer')
          return pending?.sessionId === sessionId ? pending : null
        }
        if (!pending || pending.sessionId !== sessionId || pending.attemptId !== attemptId ||
            pending.cardId !== cardId || pending.mode !== mode || pending.term !== question.term ||
            pending.answer !== question.answer || (rating !== 'again' && rating !== 'good')) {
          throw new Error('Unexpected answer')
        }
        const now = Date.now()
        writeOne(
          `INSERT INTO review_history(id, profile_id, card_id, reviewed_at, rating, mode, card_type, algorithm_version)
           VALUES (?, ?, ?, ?, ?, ?, 'flashcard', ?)`,
          attemptId, profile, cardId, now, rating, mode, algorithm)
        if (mode !== 'practice') {
          const previous = db.getFirstSync<Memory>(
            'SELECT * FROM review_states WHERE profile_id = ? AND card_id = ?', profile, cardId)
          const next = schedule(previous, rating, now)
          writeOne(
            `INSERT INTO review_states(profile_id, card_id, due_at, state_json, parameters_json, algorithm_version)
             VALUES (?, ?, ?, ?, ?, ?)
             ON CONFLICT(profile_id, card_id) DO UPDATE SET due_at = excluded.due_at,
               state_json = excluded.state_json, parameters_json = excluded.parameters_json,
               algorithm_version = excluded.algorithm_version`,
            profile, cardId, next.due_at, next.state_json, next.parameters_json, next.algorithm_version)
        }
        const next = current()
        if (!next) writeOne(finish, now, profile)
        return next
      })
    }
  }
}
