# Learning Cards V2 — interactive onboarding by screen

Deferred V2.0 scope; see [product roadmap](product-roadmap.md). The MVP only requires the documented offline help and acceptance criteria. No V2 implementation now.

**Owner decision of 28.12.2026.** V2 only. Neither the MVP nor current LC-004 scope changes. Help new users learn essential actions without showing every feature at once.

## Behavior

- On first launch, briefly welcome users and offer an introduction. Avoid a long global tutorial. Home shows only its own hints.
- Start a contextual, step-by-step tour on the first visit to each supported screen, even on a later day. After completion or a skip, suppress the tour on subsequent visits and restarts.
- Highlight a specific button or area. Briefly explain its purpose, the action to take and the expected result. Show one step at a time with progress and «Далее», «Назад», «Пропустить», «Готово» controls. When appropriate, invite the user to perform a safe action before advancing. Never create, delete or import data automatically.
- Adapt hints to actions actually available on the screen, an empty library, the selected theme and V2 features. If a target is hidden, unavailable or changed, safely skip the step or explain it without blocking the UI.
- The «Обучение» / «Показать подсказки» button in Settings replays tours for Home, Library, Statistics, Settings and additional screens. Where possible, contextual help replays only the current tour. Manual replay preserves cards, progress and settings.

## Initial scenarios (refine the design in V2)

| Screen | What to demonstrate |
| --- | --- |
| Главная | Where to start a review, select a mode/program and see how many cards await study. Explain what happens when the session starts. |
| Библиотека | Creating topics/subtopics, adding a card, saving, editing, searching and filtering by tags. |
| Редактор карточки | Question/answer, saving, canceling and adding multiple questions with answer choices in V2. Explain the result. |
| Повторение | Revealing the answer, «Помню» / «Не помню», their effect on the next FSRS due date and how to end and resume a session. For V2 quiz cards, show answer selection and feedback. |
| Статистика | Explain metrics, reporting period and study progress. Avoid claims about knowledge more precise than the underlying statistics. |
| Настройки, импорт/экспорт | Interface themes, reminders, CSV with preview, backup, restore and replaying onboarding. |
| Учебные программы | Choosing topics, schedules and limits. Explain how the program affects the practice queue without duplicating card history. |

## Scalability and agreed UX

- Store offline state locally, separate from FSRS/study data, keyed by stable screenId and tourVersion (not_started / completed / skipped and current step if needed). Support one profile/device offline and account for future profiles and migrations. A new tour version should avoid unexpectedly repeating all old hints.
- Register steps by screen and semantic element IDs without relying on absolute pixel coordinates. Use a reusable spotlight/tooltip component with localized text, correct positioning and scrolling. Require neither network nor AI.
- The Designer prepares references and agrees on visuals with the owner. Support current light/dark/system modes, future themes, large fonts, 320 dp, TalkBack/accessible labels, the «Назад» button, safe areas and keyboard. Users can always exit without losing input.
- QA checks first launch, a later first visit to a screen, independent states, replay, skip, app restart, empty and populated states, theme/scale changes and absence of side effects on cards, history or settings. The Pentester verifies safe tour actions and absence of external data transmission.

Related to `v2-question-bank.md` and `v2-visual-polish.md`. Defer implementation and full design until MVP completion and acceptance.
