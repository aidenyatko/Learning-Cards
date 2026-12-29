BEGIN IMMEDIATE;

CREATE TABLE study_programs (
  id TEXT PRIMARY KEY NOT NULL CHECK (
    length(id) = 36 AND substr(id, 9, 1) = '-' AND substr(id, 14, 1) = '-'
    AND substr(id, 19, 1) = '-' AND substr(id, 24, 1) = '-'
    AND length(replace(id, '-', '')) = 32 AND replace(id, '-', '') NOT GLOB '*[^0-9a-f]*'
  ),
  profile_id TEXT NOT NULL REFERENCES profiles(id),
  name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 100),
  active INTEGER NOT NULL CHECK (active IN (0, 1)),
  reminder INTEGER NOT NULL CHECK (reminder IN (0, 1)),
  -- Monday is bit 0. Wall time stays local across daylight saving changes.
  weekdays INTEGER NOT NULL CHECK (weekdays BETWEEN 1 AND 127),
  minute INTEGER NOT NULL CHECK (minute BETWEEN 0 AND 1439),
  weekly_goal INTEGER NOT NULL CHECK (weekly_goal BETWEEN 1 AND 7),
  limit_kind TEXT NOT NULL CHECK (limit_kind IN ('cards', 'minutes')),
  limit_value INTEGER NOT NULL CHECK (limit_value BETWEEN 1 AND 100),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE (profile_id, id)
) STRICT;

CREATE TABLE program_topics (
  profile_id TEXT NOT NULL,
  program_id TEXT NOT NULL,
  category_id TEXT NOT NULL,
  priority INTEGER NOT NULL CHECK (priority BETWEEN 1 AND 3),
  PRIMARY KEY (profile_id, program_id, category_id),
  FOREIGN KEY (profile_id, program_id) REFERENCES study_programs(profile_id, id) ON DELETE CASCADE,
  FOREIGN KEY (profile_id, category_id) REFERENCES categories(profile_id, id)
) STRICT;

PRAGMA user_version = 5;
COMMIT;
