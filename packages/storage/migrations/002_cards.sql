PRAGMA foreign_keys = ON;
BEGIN IMMEDIATE;

-- Fixed CSV slots make the option count enforceable in one atomic write.
CREATE TABLE cards (
  id TEXT PRIMARY KEY NOT NULL CHECK (
    id GLOB '????????-????-????-????-????????????'
    AND length(replace(id, '-', '')) = 32
    AND id NOT GLOB '*[^0-9a-f-]*'
  ),
  profile_id TEXT NOT NULL,
  category_id TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('flashcard', 'multiple_choice')),
  term TEXT NOT NULL CHECK (trim(term) <> ''),
  answer TEXT NOT NULL CHECK (trim(answer) <> ''),
  explanation TEXT,
  wrong_1 TEXT,
  wrong_2 TEXT,
  wrong_3 TEXT,
  created_at INTEGER NOT NULL CHECK (typeof(created_at) = 'integer'),
  updated_at INTEGER NOT NULL CHECK (typeof(updated_at) = 'integer' AND updated_at >= created_at),
  UNIQUE (profile_id, id),
  FOREIGN KEY (profile_id, category_id) REFERENCES categories(profile_id, id),
  CHECK (
    (type = 'flashcard' AND wrong_1 IS NULL AND wrong_2 IS NULL AND wrong_3 IS NULL)
    OR
    (type = 'multiple_choice'
      AND wrong_1 IS NOT NULL AND trim(wrong_1) NOT IN ('', trim(answer))
      AND wrong_2 IS NOT NULL AND trim(wrong_2) NOT IN ('', trim(answer), trim(wrong_1))
      AND (wrong_3 IS NULL OR trim(wrong_3) NOT IN ('', trim(answer), trim(wrong_1), trim(wrong_2))))
  )
);
CREATE INDEX cards_by_category ON cards(category_id);

CREATE VIEW answer_options(profile_id, card_id, option_text, is_correct) AS
  SELECT profile_id, id, answer, 1 FROM cards WHERE type = 'multiple_choice'
  UNION ALL SELECT profile_id, id, wrong_1, 0 FROM cards WHERE wrong_1 IS NOT NULL
  UNION ALL SELECT profile_id, id, wrong_2, 0 FROM cards WHERE wrong_2 IS NOT NULL
  UNION ALL SELECT profile_id, id, wrong_3, 0 FROM cards WHERE wrong_3 IS NOT NULL;

CREATE TABLE card_tags (
  profile_id TEXT NOT NULL,
  card_id TEXT NOT NULL,
  tag TEXT NOT NULL CHECK (tag = trim(tag) AND tag <> ''),
  PRIMARY KEY (profile_id, card_id, tag),
  FOREIGN KEY (profile_id, card_id) REFERENCES cards(profile_id, id) ON DELETE CASCADE
);
CREATE INDEX cards_by_tag ON card_tags(profile_id, tag);

PRAGMA user_version = 2;
COMMIT;
