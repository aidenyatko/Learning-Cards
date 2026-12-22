-- Enable foreign keys for every connection before running any transaction.
-- IDs are canonical lowercase UUIDs. Times are UTC Unix milliseconds.
PRAGMA foreign_keys = ON;
BEGIN IMMEDIATE;

CREATE TABLE profiles (
  id TEXT PRIMARY KEY NOT NULL CHECK (
    id GLOB '????????-????-????-????-????????????'
    AND length(replace(id, '-', '')) = 32
    AND id NOT GLOB '*[^0-9a-f-]*'
  ),
  created_at INTEGER NOT NULL CHECK (typeof(created_at) = 'integer'),
  updated_at INTEGER NOT NULL CHECK (typeof(updated_at) = 'integer' AND updated_at >= created_at)
);

CREATE TABLE categories (
  id TEXT PRIMARY KEY NOT NULL CHECK (
    id GLOB '????????-????-????-????-????????????'
    AND length(replace(id, '-', '')) = 32
    AND id NOT GLOB '*[^0-9a-f-]*'
  ),
  profile_id TEXT NOT NULL REFERENCES profiles(id),
  parent_id TEXT,
  name TEXT NOT NULL CHECK (name <> '' AND name = trim(name)),
  created_at INTEGER NOT NULL CHECK (typeof(created_at) = 'integer'),
  updated_at INTEGER NOT NULL CHECK (typeof(updated_at) = 'integer' AND updated_at >= created_at),
  UNIQUE (profile_id, id),
  FOREIGN KEY (profile_id, parent_id) REFERENCES categories(profile_id, id)
);

-- NULL parents would bypass a single composite UNIQUE constraint.
CREATE UNIQUE INDEX category_roots ON categories(profile_id, name)
  WHERE parent_id IS NULL;
CREATE UNIQUE INDEX category_children ON categories(profile_id, parent_id, name)
  WHERE parent_id IS NOT NULL;

-- AFTER also catches cycles closed by a multi-row insert.
CREATE TRIGGER category_cycle_insert
AFTER INSERT ON categories
WHEN NEW.parent_id IS NOT NULL
BEGIN
  SELECT RAISE(ABORT, 'category cycle')
  WHERE EXISTS (
    WITH RECURSIVE ancestors(id) AS (
      SELECT NEW.parent_id
      UNION
      SELECT c.parent_id FROM categories c JOIN ancestors a ON c.id = a.id
      WHERE c.profile_id = NEW.profile_id AND c.parent_id IS NOT NULL
    )
    SELECT 1 FROM ancestors WHERE id = NEW.id
  );
END;

CREATE TRIGGER category_cycle_update
AFTER UPDATE OF parent_id, profile_id, id ON categories
WHEN NEW.parent_id IS NOT NULL
BEGIN
  SELECT RAISE(ABORT, 'category cycle')
  WHERE EXISTS (
    WITH RECURSIVE ancestors(id) AS (
      SELECT NEW.parent_id
      UNION
      SELECT c.parent_id FROM categories c JOIN ancestors a ON c.id = a.id
      WHERE c.profile_id = NEW.profile_id AND c.parent_id IS NOT NULL
    )
    SELECT 1 FROM ancestors WHERE id = NEW.id
  );
END;

PRAGMA user_version = 1;
COMMIT;
