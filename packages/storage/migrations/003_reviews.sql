PRAGMA foreign_keys = ON;
BEGIN IMMEDIATE;

-- UTC Unix milliseconds within the JavaScript Date range.
-- Keep due_at queryable separately from the version-specific FSRS payload.
CREATE TABLE review_states (
  profile_id TEXT NOT NULL,
  card_id TEXT NOT NULL,
  due_at INTEGER NOT NULL CHECK (
    typeof(due_at) = 'integer' AND due_at BETWEEN -8640000000000000 AND 8640000000000000
  ),
  state_json TEXT NOT NULL CHECK (
    typeof(state_json) = 'text' AND json_valid(state_json) AND json_type(state_json) = 'object'
  ),
  parameters_json TEXT NOT NULL CHECK (
    typeof(parameters_json) = 'text' AND json_valid(parameters_json) AND json_type(parameters_json) = 'object'
  ),
  algorithm_version TEXT NOT NULL CHECK (typeof(algorithm_version) = 'text' AND trim(algorithm_version) <> ''),
  PRIMARY KEY (profile_id, card_id),
  FOREIGN KEY (profile_id, card_id) REFERENCES cards(profile_id, id)
);
CREATE INDEX review_states_by_due ON review_states(profile_id, due_at);

-- id is the caller's stable submission UUID. Practice can precede any scheduled state.
CREATE TABLE review_history (
  id TEXT PRIMARY KEY NOT NULL CHECK (
    typeof(id) = 'text' AND instr(id, char(0)) = 0
    AND id GLOB '????????-????-????-????-????????????'
    AND length(replace(id, '-', '')) = 32
    AND id NOT GLOB '*[^0-9a-f-]*'
  ),
  profile_id TEXT NOT NULL,
  card_id TEXT NOT NULL,
  reviewed_at INTEGER NOT NULL CHECK (
    typeof(reviewed_at) = 'integer' AND reviewed_at BETWEEN -8640000000000000 AND 8640000000000000
  ),
  rating TEXT NOT NULL CHECK (rating IN ('again', 'good')),
  mode TEXT NOT NULL CHECK (mode IN ('scheduled', 'new', 'mistakes', 'practice')),
  -- Historical format may differ from the current card during backup restore.
  card_type TEXT NOT NULL CHECK (card_type IN ('flashcard', 'multiple_choice')),
  algorithm_version TEXT NOT NULL CHECK (typeof(algorithm_version) = 'text' AND trim(algorithm_version) <> ''),
  FOREIGN KEY (profile_id, card_id) REFERENCES cards(profile_id, id)
);
CREATE INDEX review_history_by_card ON review_history(profile_id, card_id, reviewed_at);

PRAGMA user_version = 3;
COMMIT;
