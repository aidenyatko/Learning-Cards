import type { LibraryDatabase } from './library.ts'

export interface ProgramTopic {
  categoryId: string
  priority: number
}

export interface ProgramInput {
  name: string
  active: boolean
  reminder: boolean
  weekdays: number // Monday = 1, Sunday = 64
  minute: number // Local minutes since midnight
  weeklyGoal: number
  limitKind: 'cards' | 'minutes'
  limitValue: number
  cardsPerSession?: number // Independent target for time-limited sessions.
  topics: ProgramTopic[]
}

export interface Program extends ProgramInput {
  id: string
}

export const maxPrograms = 100
export function weeklyTarget(program: ProgramInput) {
  return program.weeklyGoal * (program.limitKind === 'cards' ? program.limitValue : program.cardsPerSession ?? 20)
}

export function nextLesson(program: Program, now = Date.now()): number | null {
  if (!program.active) return null
  for (let offset = 0; offset <= 7; offset++) {
    const day = new Date(now)
    day.setDate(day.getDate() + offset)
    day.setHours(0, program.minute, 0, 0)
    if ((program.weekdays & (1 << ((day.getDay() + 6) % 7))) && day.getTime() > now) return day.getTime()
  }
  return null
}
export const maxTopics = 100

export function programName(raw: string) {
  const name = raw.trim().normalize('NFC')
  if (!name || name.length > 100 || /[\0\r\n]/.test(name)) throw new Error('Invalid program name')
  return name
}

export function programRepository(db: LibraryDatabase, profile: string, uuid: () => string,
  transaction: <T>(fn: () => T) => T) {
  function list(): Program[] {
    return transaction(() => {
      type Row = Omit<Program, 'active' | 'reminder' | 'topics'> & { active: number, reminder: number }
      const programs = db.getAllSync<Row>(
        `SELECT id, name, active, reminder, weekdays, minute, weekly_goal AS weeklyGoal,
                limit_kind AS limitKind, limit_value AS limitValue, cards_per_session AS cardsPerSession
           FROM study_programs WHERE profile_id = ? ORDER BY created_at, rowid`, profile)
      const groups = new Map<string, ProgramTopic[]>()
      for (const { programId, ...topic } of db.getAllSync<ProgramTopic & { programId: string }>(
        `SELECT program_id AS programId, category_id AS categoryId, priority
           FROM program_topics WHERE profile_id = ? ORDER BY rowid`, profile)) {
        const group = groups.get(programId) ?? []
        group.push(topic)
        groups.set(programId, group)
      }
      return programs.map(row => ({
        ...row, active: row.active === 1, reminder: row.reminder === 1, topics: groups.get(row.id) ?? []
      }))
    })
  }

  function save(input: ProgramInput, existingId: string | null = null): string {
    return transaction(() => {
      const name = programName(input.name)
      const { cardsPerSession = 20 } = input
      if (typeof input.active !== 'boolean' || typeof input.reminder !== 'boolean' ||
          !Array.isArray(input.topics) || !input.topics.length || input.topics.length > maxTopics ||
          ![input.weekdays, input.minute, input.weeklyGoal, input.limitValue, cardsPerSession].every(Number.isInteger)) {
        throw new Error('Invalid program')
      }
      // SQLite checks the same ranges and profile-scoped references for saves and restores.
      const now = Date.now()
      const values = [name, Number(input.active), Number(input.reminder), input.weekdays, input.minute,
        input.weeklyGoal, input.limitKind, input.limitValue, cardsPerSession, now]
      const id = existingId ?? uuid()
      if (existingId === null) {
        const count = db.getFirstSync<{ n: number }>(
          'SELECT count(*) AS n FROM study_programs WHERE profile_id = ?', profile)
        if (!count || count.n >= maxPrograms) throw new Error('Program limit reached')
        db.runSync(`INSERT INTO study_programs
          (name, active, reminder, weekdays, minute, weekly_goal, limit_kind, limit_value,
           cards_per_session, updated_at, created_at, profile_id, id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          ...values, now, profile, id)
      } else {
        const result = db.runSync(`UPDATE study_programs SET name = ?, active = ?, reminder = ?,
          weekdays = ?, minute = ?, weekly_goal = ?, limit_kind = ?, limit_value = ?, cards_per_session = ?, updated_at = ?
          WHERE profile_id = ? AND id = ?`, ...values, profile, id)
        if (result.changes !== 1) throw new Error('Program unavailable')
        db.runSync('DELETE FROM program_topics WHERE profile_id = ? AND program_id = ?', profile, id)
      }
      for (const topic of input.topics) {
        if (!Number.isInteger(topic.priority)) throw new Error('Invalid priority')
        db.runSync('INSERT INTO program_topics (profile_id, program_id, category_id, priority) VALUES (?, ?, ?, ?)',
          profile, id, topic.categoryId, topic.priority)
      }
      return id
    })
  }

  function remove(id: string) {
    transaction(() => {
      db.runSync('UPDATE program_runs SET program_id = NULL WHERE profile_id = ? AND program_id = ?', profile, id)
      if (db.runSync('DELETE FROM study_programs WHERE profile_id = ? AND id = ?', profile, id).changes !== 1) {
        throw new Error('Program unavailable')
      }
    })
  }

  return { list, save, remove, nextLesson }
}
