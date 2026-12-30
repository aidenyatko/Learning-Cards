PRAGMA foreign_keys = ON;
BEGIN IMMEDIATE;

ALTER TABLE study_programs ADD COLUMN cards_per_session INTEGER NOT NULL DEFAULT 20
  CHECK (cards_per_session BETWEEN 1 AND 100);

-- Older timed sessions retained only answered items. Their original limit is unknown.
ALTER TABLE study_sessions ADD COLUMN planned_count INTEGER NOT NULL DEFAULT 0
  CHECK (planned_count BETWEEN 0 AND 100);
UPDATE study_sessions SET planned_count = (
  SELECT count(*) FROM study_items i
  WHERE i.profile_id = study_sessions.profile_id AND i.session_id = study_sessions.id
);

PRAGMA user_version = 7;
COMMIT;
