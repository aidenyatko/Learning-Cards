// Structural subset of expo-sqlite's SQLiteDatabase.
export interface MigrationDatabase {
  execSync(sql: string): void
  getFirstSync<T>(sql: string): T | null
  isInTransactionSync(): boolean
}

const files = [
  '001_profiles_categories.sql', '002_cards.sql', '003_reviews.sql', '004_study.sql', '005_programs.sql',
  '006_program_runs.sql', '007_session_plan.sql'
] as const
export type MigrationFile = typeof files[number]

function schemaVersion(db: MigrationDatabase): number {
  const version = db.getFirstSync<{ user_version: number }>('PRAGMA user_version')?.user_version
  if (version == null || !Number.isInteger(version) || version < 0 || version > files.length) {
    throw new Error(`Unsupported SQLite schema version: ${version}`)
  }
  return version
}

// Call on every open. Load only bundled, trusted SQL, never imported user data.
export function migrate(db: MigrationDatabase, loadSql: (file: MigrationFile) => string): void {
  if (db.isInTransactionSync()) throw new Error('Cannot migrate inside a transaction')
  db.execSync('PRAGMA foreign_keys = ON')
  if (db.getFirstSync<{ foreign_keys: number }>('PRAGMA foreign_keys')?.foreign_keys !== 1) {
    throw new Error('SQLite foreign key enforcement is required')
  }

  let version = schemaVersion(db)
  for (const file of files.slice(version)) {
    const sql = loadSql(file)
    try {
      // Each file owns BEGIN IMMEDIATE, user_version and COMMIT.
      db.execSync(sql)
      version += 1
      if (db.isInTransactionSync() || schemaVersion(db) !== version) {
        throw new Error(`Migration did not commit schema version ${version}: ${file}`)
      }
    } catch (error) {
      if (db.isInTransactionSync()) db.execSync('ROLLBACK')
      throw error
    }
  }
}
