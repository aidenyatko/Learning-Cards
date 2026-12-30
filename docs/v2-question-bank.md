# Learning Cards V2 — per-card question bank

Deferred V2.0 scope. The current release authority is [product roadmap](product-roadmap.md). V2 also includes expanded study plans, media attachments, flip/swipe, search debounce and guided walkthrough; extensive visual design belongs to V3. No V2 implementation now.

Owner decision of 27.12.2026, 21:22 (Kyiv). Owner clarification on 28.12.2026 at 11:49 Kyiv time. **All multiple-choice tests (even a single question) and Markdown/code highlighting belong exclusively to V2**. Account for model extensibility, review history and CSV now. Avoid question bank UI, extra functionality and schema changes unless essential for the MVP.

## Confirmed behavior

- A card remains one unit of knowledge and one FSRS scheduling object. In V2 the author can manually create one or more multiple-choice questions from the material on a single card.
- Randomly select one question from its bank for each new review. If only one exists, select it. Keep the selection stable throughout the current attempt, including navigation back, restart and transaction retry.
- A correct answer means «Помню» (good), an incorrect answer «Не помню» (again). Each attempt creates exactly one review_history event and updates the card's single state. Questions have no separate FSRS states. Existing practice rules keep FSRS unchanged.
- Authors edit questions and choices separately from the main material. Preserve existing cards and progress. Random selection may repeat a question. Distribution improvements can be decided separately.

## Extension architecture (proposal outside MVP DDL)

- Preserve stable card_id and profile_id boundaries. In V2 add child records in card_questions (question_id, profile_id, card_id, stem, explanation/revision) and question_options (option_id, question_id, text, is_correct), with an index on (profile_id, card_id). Never duplicate cards for questions or store the entire bank in fixed card columns. Enforce relationships and option validation in the domain and transactions. Require one correct answer and two or three incorrect answers under the current format, allowing future expansion.
- Current SQLite migration 002 includes term/answer/wrong_1..wrong_3 and the answer_options view. Never rewrite accepted migrations. A future migration converts an existing multiple_choice card into a single child question with options, preserving the card identifier, categories, tags, review_states and review_history. Preserve existing behavior for a flashcard without questions.
- In V2 history and active sessions may reference the selected question_id and revision or an immutable question/answer snapshot. Older events have nullable question_id. Deleting or editing a question preserves historical results. A stable submission ID ensures idempotency. Select questions independently of the FSRS calculation date and test the random generator with a controlled seed.

## CSV compatibility and scaling (draft V2 format)

- Preserve current MVP headers (V1 accepts only flashcard and rejects multiple_choice in preview as V2). Required columns are category_path,type,term,answer,wrong_1,wrong_2,wrong_3 with optional explanation,tags. In V2 importing legacy multiple_choice creates one question, while flashcard creates a card with the original material. Preserve compatibility with existing files.
- Proposed V2 format uses UTF-8 CSV with explicit schema_version=2 and one row per question. A repeated card_key groups rows into one card and question_key uniquely identifies questions. Category, main material and tags must match across rows sharing a card_key. Show mismatches and duplicates with row numbers before import. Avoid fixed fields limiting rows (questions) per card. Allow rows for cards without questions if question fields are empty.
- Example header is schema_version,card_key,category_path,term,answer,question_key,question,correct_answer,wrong_1,wrong_2,wrong_3,question_explanation,tags
- In this example both rows belong to one card.
  2,acid-atomicity,Python > Базы данных,Атомарность,Транзакция выполняется полностью или не выполняется,acid-q1,Что означает Atomicity?,Всё или ничего,Шифрование,Многопоточность,,,
  2,acid-atomicity,Python > Базы данных,Атомарность,Транзакция выполняется полностью или не выполняется,acid-q2,Что произойдёт при откате транзакции?,Изменения отменятся,Изменения сохранятся,Создастся новая база,,,
- The CSV reader/preview must group by keys regardless of row order, check option uniqueness and presence of the correct answer, and support quoting and multiline text. Import a card and its bank atomically. Export stable UUIDs. Accept human-readable keys in user CSV as import grouping identifiers only, never as primary keys. Never merge by text or category or overwrite existing progress on reimport without explicit owner choice. The full versioned backup must preserve the bank, keys, history and selected question in the active session. Import old backups without data loss.
- Agree on exact headers and update/conflict policy before finalizing CSV V2. Add a separate sample and round-trip test in V2, outside the current MVP.

## V2 criteria

1. Importing two or more questions sharing one card_key creates one card with N questions, never N cards.
2. Select one question from the bank per review. Test with a controlled generator. Resuming an attempt preserves its question.
3. Map answers to good/again. Two different formulations on one card share one FSRS state. Retry creates no second review. History and progress survive restart.
4. The MVP → V2 migration, CSV v1/v2 and backup round-trips preserve cards, UUIDs, progress, categories, tags and history. Import errors leave no partial records.
5. The entire flow works offline. Implement V2 after completing the MVP.


### Acceptance examples

Use the CSV keys above as labels for one existing card in one profile. Record its history count and FSRS state before the first attempt.

1. With only `acid-q1` available, every review selects it. Answer “Всё или ничего” in a scheduled review. Expect `good`, one new history event and one update to the existing card state.
2. Add `acid-q2` without changing the card ID, history or progress. Set the controlled generator to return `acid-q2`, `acid-q2` on successive new attempts. On the first, navigate away, return and restart the app. The same question remains active without another draw or history event.
3. Answer “Изменения сохранятся” in that scheduled attempt. Expect `again` on the same card state. Retry the same submission after a lost acknowledgement. The retry consumes no draw and makes no additional state change. History has grown by exactly two events since the initial count.
4. Start a new practice attempt. The repeated `acid-q2` is valid. Answer “Изменения отменятся” for `good`. History now contains three additional events. The single FSRS state, including its interval and due date, still matches the snapshot immediately before practice.

## Markdown and code (V2)
Render Markdown and highlight code blocks for technical cards locally without executing code, loading remote resources or using scripts. Provide a safe plain-text fallback and preserve source text across CSV/backup round-trips. Display plain text until V2.
