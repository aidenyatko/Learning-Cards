BEGIN IMMEDIATE;

-- Preserve timing and attempts even when the originating program is removed.
CREATE TABLE program_runs (
  profile_id TEXT NOT NULL,
  session_id TEXT PRIMARY KEY NOT NULL,
  program_id TEXT,
  duration INTEGER NOT NULL CHECK (duration BETWEEN 0 AND 100),
  FOREIGN KEY (profile_id, session_id) REFERENCES study_sessions(profile_id, id),
  FOREIGN KEY (profile_id, program_id) REFERENCES study_programs(profile_id, id)
) STRICT;
CREATE INDEX runs_by_program ON program_runs(profile_id, program_id);

PRAGMA user_version = 6;
COMMIT;
