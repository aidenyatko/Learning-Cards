import type { LibraryDatabase } from './library.ts'
import { algorithm, schedule, type Answer, type Memory } from './schedule.ts'

export type Mode = 'scheduled' | 'new' | 'mistakes' | 'practice'
export interface StudyOptions {
  programId?: string
  categoryId: string | null
  mode: Mode
  limit: number
}

export interface Question {
  expiresAt: number | null
  sessionId: string
  cardId: string
  attemptId: string
  term: string
  answer: string
  explanation: string | null
  mode: Mode
  total: number
  completed: number
}

type Transaction = <T>(operation: () => T) => T

const scope = `WITH RECURSIVE roots(id, priority) AS (
    SELECT id, 1 FROM categories WHERE profile_id = ? AND id = ?
    UNION ALL
    SELECT category_id, priority FROM program_topics WHERE profile_id = ? AND program_id = ?
  ), tree(id, priority) AS (
    SELECT * FROM roots
    UNION
    SELECT c.id, t.priority FROM categories c JOIN tree t ON c.parent_id = t.id WHERE c.profile_id = ?
  ), topics AS (SELECT id, max(priority) AS priority FROM tree GROUP BY id)`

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

  // Keep answered items for history and retries. Discard only uncommitted queue entries.
  function closeSession(id: string, at: number | null) {
    const row = db.getFirstSync<{
      completed: number, total: number, finished_at: number | null, lastActivity: number
    }>(
      `SELECT s.planned_count AS total, s.finished_at, count(h.id) AS completed,
         coalesce(max(h.reviewed_at), s.started_at) AS lastActivity
       FROM study_sessions s LEFT JOIN study_items i
         ON i.session_id = s.id AND i.profile_id = s.profile_id
       LEFT JOIN review_history h
         ON h.profile_id = i.profile_id AND h.id = i.attempt_id AND h.card_id = i.card_id
       WHERE s.profile_id = ? AND s.id = ? GROUP BY s.id`, profile, id)
    if (!row) throw new Error('Unexpected session')
    if (row.finished_at === null) {
      db.runSync(`DELETE FROM study_items WHERE profile_id = ? AND session_id = ?
        AND NOT EXISTS (SELECT 1 FROM review_history h
          WHERE h.profile_id = study_items.profile_id AND h.id = study_items.attempt_id
            AND h.card_id = study_items.card_id)`, profile, id)
      writeOne(`UPDATE study_sessions SET finished_at = ?
        WHERE profile_id = ? AND id = ? AND finished_at IS NULL`, at ?? row.lastActivity, profile, id)
    }
    return { completed: row.completed, total: row.total }
  }

  function closePending() {
    const pending = db.getFirstSync<{ id: string }>(
      'SELECT id FROM study_sessions WHERE profile_id = ? AND finished_at IS NULL', profile)
    return pending ? closeSession(pending.id, null) : null
  }

  function current(): Question | null {
    const now = Date.now()
    const expired = db.getFirstSync<{ id: string }>(
      `SELECT s.id FROM study_sessions s JOIN program_runs p
         ON p.session_id = s.id AND p.profile_id = s.profile_id
       WHERE s.profile_id = ? AND s.finished_at IS NULL AND p.duration > 0
         AND s.started_at + p.duration * 60000 <= ?`, profile, now)
    if (expired) {
      closeSession(expired.id, now)
      return null
    }
    // Count the surviving items, including answers already committed before a restart.
    return db.getFirstSync<Question>(
      `WITH queue AS (
         SELECT i.*, h.id AS answered,
           CASE WHEN p.duration > 0 THEN s.started_at + p.duration * 60000 END AS expiresAt
         FROM study_sessions s
         LEFT JOIN program_runs p ON p.session_id = s.id AND p.profile_id = s.profile_id
         JOIN study_items i ON i.session_id = s.id AND i.profile_id = s.profile_id
         LEFT JOIN review_history h ON h.id = i.attempt_id AND h.profile_id = i.profile_id
           AND h.card_id = i.card_id
         WHERE s.profile_id = ? AND s.finished_at IS NULL
       )
       SELECT q.session_id AS sessionId, q.card_id AS cardId, q.attempt_id AS attemptId,
              c.term, c.answer, c.explanation, q.mode, q.expiresAt,
              (SELECT count(*) FROM queue) AS total,
              (SELECT count(answered) FROM queue) AS completed
       FROM queue q JOIN cards c ON c.profile_id = q.profile_id AND c.id = q.card_id
       WHERE q.answered IS NULL AND c.type = 'flashcard'
       ORDER BY q.position LIMIT 1`, profile)
  }

  function candidates({ categoryId, mode, limit, programId }: StudyOptions, now: number) {
    if (!['scheduled', 'new', 'mistakes', 'practice'].includes(mode) ||
        !Number.isInteger(limit) || limit < 1 || limit > 100) throw new Error('Invalid study options')
    // Scheduled sessions include unseen cards only after due cards. Mistakes respect FSRS due dates.
    return db.getAllSync<{ id: string; due_at: number | null }>(
      `${scope}
       SELECT c.id, r.due_at FROM cards c
       LEFT JOIN topics t ON t.id = c.category_id
       LEFT JOIN review_states r ON r.profile_id = c.profile_id AND r.card_id = c.id
       WHERE c.profile_id = ? AND c.type = 'flashcard'
         AND (? IS NULL OR t.id IS NOT NULL)
         AND CASE ?
           WHEN 'practice' THEN 1
           WHEN 'scheduled' THEN r.due_at IS NULL OR r.due_at <= ?
           WHEN 'new' THEN r.due_at IS NULL
           WHEN 'mistakes' THEN r.due_at <= ? AND ${lastRating} = 'again'
         END
       ORDER BY r.due_at IS NULL, t.priority DESC, r.due_at, c.created_at, c.id LIMIT ?`,
      profile, categoryId, profile, programId ?? null, profile, profile, categoryId ?? programId ?? null, mode, now, now, limit)
  }

  const repository = {
    statistics() {
      return transaction(() => {
        const now = Date.now()
        const cards = db.getFirstSync<{ learned: number, due: number }>(
          `SELECT count(*) AS learned, count(CASE WHEN r.due_at <= ? THEN 1 END) AS due
           FROM review_states r JOIN cards c ON c.profile_id = r.profile_id AND c.id = r.card_id
           WHERE r.profile_id = ? AND c.type = 'flashcard'`, now, profile)
        const answers = db.getFirstSync<{ attempts: number, correct: number }>(
          `SELECT count(*) AS attempts, count(CASE WHEN rating = 'good' THEN 1 END) AS correct
           FROM review_history WHERE profile_id = ? AND card_type = 'flashcard'`, profile)
        if (!cards || !answers) throw new Error('Missing statistics')
        const difficult = db.getAllSync<{ id: string, name: string, errors: number }>(
          `SELECT t.id, t.name, count(*) AS errors FROM review_history h
           JOIN cards c ON c.profile_id = h.profile_id AND c.id = h.card_id
           JOIN categories t ON t.profile_id = c.profile_id AND t.id = c.category_id
           WHERE h.profile_id = ? AND h.card_type = 'flashcard' AND h.rating = 'again'
           GROUP BY t.id ORDER BY errors DESC, t.name, t.id LIMIT 5`, profile)
        // Local midnights can be 23 or 25 hours apart. Bind calendar boundaries from JS.
        const dates = Array.from({ length: 29 }, (_, i) => {
          const date = new Date(now)
          return new Date(date.getFullYear(), date.getMonth(), date.getDate() + i - 27).getTime()
        })
        const days = db.getAllSync<{ start: number, attempts: number }>(
          `WITH days(start, stop) AS (VALUES ${dates.slice(1).map(() => '(?, ?)').join(',')})
           SELECT d.start, count(h.id) AS attempts FROM days d
           LEFT JOIN review_history h ON h.profile_id = ? AND h.card_type = 'flashcard'
             AND h.reviewed_at >= d.start AND h.reviewed_at < d.stop
           GROUP BY d.start ORDER BY d.start`,
          ...dates.slice(1).flatMap((stop, i) => {
            const start = dates[i]
            if (start === undefined) throw new Error('Missing activity interval')
            return [start, stop]
          }), profile)
        return { ...cards, ...answers, difficult, days }
      })
    },
    progress(programId: string) {
      return transaction(() => {
        const monday = new Date()
        monday.setHours(0, 0, 0, 0)
        monday.setDate(monday.getDate() - (monday.getDay() + 6) % 7)
        const row = db.getFirstSync<{ total: number, learned: number, weekly: number }>(
          `${scope}
           SELECT count(*) AS total, count(r.card_id) AS learned,
             (SELECT count(*) FROM program_runs p
              JOIN study_items i ON i.session_id = p.session_id AND i.profile_id = p.profile_id
              JOIN review_history h ON h.id = i.attempt_id AND h.profile_id = i.profile_id AND h.card_id = i.card_id
              WHERE p.profile_id = ? AND p.program_id = ? AND h.reviewed_at BETWEEN ? AND ?) AS weekly
           FROM cards c JOIN topics t ON t.id = c.category_id
           LEFT JOIN review_states r ON r.profile_id = c.profile_id AND r.card_id = c.id
           WHERE c.profile_id = ? AND c.type = 'flashcard'`,
          profile, null, profile, programId, profile, profile, programId, monday.getTime(), Date.now(), profile)
        if (!row) throw new Error('Missing progress')
        return row
      })
    },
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
    finish: (sessionId: string) => transaction(() => closeSession(sessionId, Date.now())),
    recover: () => transaction(closePending),

    start(options: StudyOptions) {
      return transaction(() => {
        const pending = current()
        if (pending) return pending
        const now = Date.now()
        // A paused session may have lost its last unanswered card through deletion.
        closePending()
        let limit = options.limit
        let duration = 0
        if (options.programId !== undefined) {
          const program = db.getFirstSync<{ limit_kind: string, limit_value: number }>(
            'SELECT limit_kind, limit_value FROM study_programs WHERE profile_id = ? AND id = ? AND active = 1',
            profile, options.programId)
          if (!program || options.categoryId !== null) throw new Error('Invalid program')
          if (program.limit_kind === 'cards') limit = Math.min(limit, program.limit_value)
          else duration = program.limit_value
        }
        const cards = candidates({ ...options, limit }, now)
        if (!cards.length) return null
        const session = uuid()
        writeOne('INSERT INTO study_sessions(profile_id, id, started_at, planned_count) VALUES (?, ?, ?, ?)',
          profile, session, now, cards.length)
        if (options.programId !== undefined) {
          writeOne('INSERT INTO program_runs(profile_id, session_id, program_id, duration) VALUES (?, ?, ?, ?)',
            profile, session, options.programId, duration)
        }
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

    submit(question: Question, rating: Answer): Question | null {
      return repository.submitResult(question, rating).next
    },

    submitResult(question: Question, rating: Answer) {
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
          return { next: pending?.sessionId === sessionId ? pending : null, saved: true }
        }
        if (!pending && db.getFirstSync(`SELECT 1 FROM program_runs p JOIN study_sessions s
          ON p.session_id = s.id AND p.profile_id = s.profile_id
          WHERE p.profile_id = ? AND s.id = ? AND p.duration > 0 AND s.finished_at IS NOT NULL`, profile, sessionId)) {
          return { next: null, saved: false }
        }
        if (!pending || pending.sessionId !== sessionId || pending.attemptId !== attemptId ||
            pending.cardId !== cardId || pending.mode !== mode || pending.term !== question.term ||
            pending.answer !== question.answer || pending.explanation !== question.explanation ||
            (rating !== 'again' && rating !== 'good')) {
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
        if (!next) closeSession(sessionId, now)
        return { next, saved: true }
      })
    }
  }
  return repository
}
