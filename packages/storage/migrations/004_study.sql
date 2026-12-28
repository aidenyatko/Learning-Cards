PRAGMA foreign_keys = ON;
BEGIN IMMEDIATE;

CREATE TABLE study_sessions (
  profile_id TEXT NOT NULL REFERENCES profiles(id),
  id TEXT NOT NULL PRIMARY KEY,
  started_at INTEGER NOT NULL,
  finished_at INTEGER,
  UNIQUE (profile_id, id)
);
CREATE UNIQUE INDEX one_active_session ON study_sessions(profile_id) WHERE finished_at IS NULL;

-- A committed review_history row with this attempt_id marks the item as answered.
-- Unanswered cards may still be removed from the library while a session is paused.
CREATE TABLE study_items (
  profile_id TEXT NOT NULL,
  session_id TEXT NOT NULL,
  attempt_id TEXT NOT NULL PRIMARY KEY,
  card_id TEXT NOT NULL,
  position INTEGER NOT NULL CHECK (position >= 0),
  mode TEXT NOT NULL CHECK (mode IN ('scheduled', 'new', 'mistakes', 'practice')),
  UNIQUE (session_id, position),
  UNIQUE (session_id, card_id),
  FOREIGN KEY (profile_id, session_id) REFERENCES study_sessions(profile_id, id),
  FOREIGN KEY (profile_id, card_id) REFERENCES cards(profile_id, id) ON DELETE CASCADE
);
CREATE INDEX study_items_by_card ON study_items(profile_id, card_id);

PRAGMA user_version = 4;
COMMIT;
