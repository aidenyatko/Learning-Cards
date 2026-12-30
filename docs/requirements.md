# MVP requirements

## Owner release documentation correction - 30 December 2026

Use SovaDeck as the MVP product name. The README must display the approved owl, a prominent release APK link, a concise English overview, and real screenshots with synthetic sample data. Keep the version 1.0.1 preview local until the owner authorizes publication again. No V2 implementation.

## Owner correction - SovaDeck logo placement, 30 December 2026

This supersedes the earlier Settings-footer brand placement. Keep the approved owl artwork consistent across launcher, cold startup and primary screen headings (Home, Library, Statistics, Settings). Only by Aidenyatko belongs in the Settings footer. Derive Android adaptive-icon padding without altering the owl pixels; the system still controls the outer mask. Preserve application identity, signing and local data. Deliver an updated APK for owner review without remote publication.

## Owner addendum - 30 December 2026, SovaDeck branding

The original Learning Cards MVP is renamed SovaDeck for its branding-only candidate. Display the approved owl-and-cards logo in launcher/installer icon resources, startup screen and Settings footer, with the SovaDeck name and exact by Aidenyatko credit on startup and Settings. Reuse the same brand asset and size-aware component. Preserve application ID, signing identity, existing SQLite filename, schema, FSRS and content. The separate MuniDeck project is not affected. Owner requested automated checks and APK delivery for personal UI acceptance, not publication or development of V2.

## Current owner decisions and RC acceptance (30 December 2026)

LC-006e Library correction keeps global card search in the Library. Opening a topic provides its own search over the term, answer and explanation of cards in that topic. Remove the Library Topic filter control. Clearing either search restores its corresponding list. The change leaves stored cards and progress unchanged.

LC-006e preserves the approved RC design. In Settings, use a flexible spacer to keep the centered `by Aidenyatko` credit at the bottom above the tab bar when content fits. When content expands or available space shrinks, the spacer yields and the credit scrolls as the last item. Keep all controls and the credit reachable without overlap or clipping. Preserve the cold startup. Upgrade TEST build 2 in place with versionCode 3 and the same signing identity.

[Product roadmap](product-roadmap.md) is authoritative for all deferred phases. Only V1 MVP corrections are authorized; stop after delivering the verified RC for owner approval. No V2 or later runtime implementation.

- Branded cold startup is mandatory: current/provisional logo, display name, exact **by Aidenyatko** below, no "Made". Minimum intentional display approximately 1.5 seconds (1–2 seconds); if readiness takes longer, wait without freezing. Ordinary retained-process resume must not repeat the delay. No full glassmorphism redesign in MVP. The author credit appears only on the startup and bottom of Settings/about, not other screens.
- English, Ukrainian and Russian **interface localization** offline; first cold launch adopts a supported device language, else English. Add a persistent manual selection in Settings. Translate UI labels, help, errors and accessibility text, not existing card content, user category names, identifiers, CSV schema, scores, FSRS, history or dates. Test all three locales, default/fallback, switching, persistence, compact screens, large fonts and both themes.
- MVP tags: no tags in card creation/editing/display, filters, search or exported CSV/sample. Accept legacy tags on input; preserve existing legacy values non-destructively in local storage and full backups, not through the new MVP CSV schema. Search term/question, answer and explanation globally or by category. Keep downloadable offline UTF-8 sample and clear import help. No dedicated FAQ screen; use contextual help in existing screens.
- Start lesson through clear button and a labeled setup modal with down chevrons, topic/mode/limit and Start/Cancel. Commit each answer durably once. Explicit Finish or next cold start after process closure records actual answered cards; remaining cards are not asked, penalized or rescheduled. Ordinary backgrounding/resume continues the session. Test explicit early finish, retained-process resume, cold recovery and all transitions.
- Maintain existing dedicated persistent TEST signing identity (CN=Aidenyatko; unique neutral project alias, no working app name). Verify the actual identity first; do not silently regenerate or reuse RePixel's private key. Keep key and backup securely outside Git, passwords and logs; verify certificate fingerprint, SHA-256 APK, package ID, versionCode, ARM64, non-debug, offline manifest and disabled Android Auto Backup where required. When approved later, establish a separate permanent production signer and verify full backup/restore before any incompatible signing change. No uninstall without explicit approval and verified backup.
- Required every release: CSV export→import unchanged and full backup→restore round trip preserving supported IDs, tree, cards, programs, review history, FSRS and statistics; compatible version upgrades preserve data without reimport, duplicate events or overwriting. Use isolated real DOU source corpus after MVP approval and synthetic fixtures now. QA and Pentester verify failure safety and migration. Prepare English portfolio README/evidence, audit all branches/history/tags for secrets, personal data and licensing before publication. No publication, push or main/master merge until explicit owner approval.

## Goal and constraints
A personal Android app for studying and preparing for interviews. The first release works entirely offline with one local profile and no login, accounts, server, cloud sync, subscriptions or ads. Neither first launch nor regular use requires internet access. All data, resources, scheduling and notifications stay local. Future web and desktop clients will share the core. See [architecture.md](architecture.md) for technical boundaries.

## Categories and cards
- MVP categories and subcategories (for example, Python > FastAPI) support reviewing an individual topic or section, a parent topic with its descendants, or all topics. The data model is a tree without an artificial depth limit. The MVP UI need not support editing arbitrarily deep trees. Prevent cycles and preserve history when moving items.
- Support CRUD, moves between topics and immediate category-scoped search across the term, answer and explanation. Hide legacy tags from editors, displays, search, filters and import guidance. Preserve legacy values during edits and full backup/restore; the new MVP CSV export has no tags. Each card belongs to one node.
- A flashcard has a term or question on the front and a definition, explanation and optional example on the back. Recall controls are «Помню» / «Не помню».
- V2 covers all multiple_choice tests, including single-question tests. See [v2-question-bank.md](v2-question-bank.md) for the question bank and rules. The MVP supports only ordinary self-rated flashcards.
- The MVP supports plain text, including multiple lines. Markdown and syntax-highlighted code blocks are deferred to V2. Never execute code or fetch resources over the network.
- Free-text answers graded by AI, automatic generation, login, registration, roles and multi-user features are outside the MVP.

## Study programs
- Users can create, name, edit, activate, pause and delete multiple saved programs (for example, «Техсобес» or «Английский»).
- Each program includes selected categories and subcategories, topic priority, recurring weekdays and time, target study frequency and a card count or session duration limit. Save schedules and reminders locally.
- Measure weekly program progress in answered cards. Multiply the target sessions per week by the cards per session (for example, 7 × 20 = 140). For a duration limit, use a separate cards-per-session target that defaults to 20. This target does not end a timed session.
- Count each committed answer in that program immediately in the local week of its answer timestamp, including repeated cards and Again ratings. Retrying the same write counts once. Partial sessions contribute their actual answers. Session completion, early exit and cold recovery add no extra credit. Unanswered cards and answers outside the program contribute nothing.
- Allow manual launch or launch from a local reminder. Show the next session and progress. Programs select scope and relative priority. FSRS sets individual card due dates. A frequent schedule alone must never change an FSRS due date. Allow free practice outside scheduled times without changing review plans.
- Overlapping programs share a single memory state per card. Avoid duplicate cards within a session. Editing or deleting a program preserves cards and history.

## Reviews and statistics
- Run FSRS locally in TypeScript. «Не помню» → Again and «Помню» → Good. Automatic grading of answer choices belongs to V2. Review mistakes sooner and learned cards less often. Never replace the algorithm with fixed intervals.
- Support scheduled reviews, new cards, mistakes and free practice that leaves intervals unchanged. Allow selection of a topic, program or all cards and a session limit. Shuffling answer choices belongs to V2. Keep the active session available when navigating back or temporarily backgrounding the app while the process survives. Provide an explicit Finish session action showing actual answers against the plan. Record early closure even with zero answers. Leave unanswered cards eligible without recording mistakes. On the next cold launch, reconcile open sessions from durable committed answers before starting new work. Never replay FSRS updates or synthesize answers during recovery. Android may omit termination callbacks, so the exact time of closure may be unknown.
- Save memory state, next review, counters, attempt history (time, rating, type, algorithm version) and progress. Store dates in UTC and display local time. Show learned and due cards, correct answers, difficult topics and an activity calendar.
- Use local notifications without a push server. Study must work without notifications.

## Screens and UX
Home (reviews and programs), library, editor, study, study program editor, statistics, import/export and settings. Support light and dark themes, accessibility and a minimalist interface. Follow the approved MVP mockup. Home shows a prominent Start or Resume action and study programs. Open a dismissible session setup modal with separate labeled topic, mode and limit selectors, dropdown chevrons, Start and Cancel. Preserve choices and pending sessions.

## CSV and backups
Use UTF-8 with a header on the first line. Preserve compatibility with examples/cards.csv using category_path,type,term,answer,wrong_1,wrong_2,wrong_3 and optional explanation. Accept the legacy tags column for compatibility only. Separate category_path segments with > and reject empty segments. MVP accepts type=flashcard with empty incorrect answers. Keep wrong_1..wrong_3 for compatibility. Preview multiple_choice as an unsupported V2 type without silent conversion or data loss. The MVP acceptance sample must contain only flashcards. Provide an offline action that saves an editable UTF-8 flashcard example without tags via the Android file picker. Explain the headers, category paths, preview and confirmation. Downloading or canceling must never import or change study data. Verify the saved file on a clean offline installation. Support quoting, commas, quotation marks and multiline text. Preview row numbers, errors and duplicates, require confirmation before import, save transactionally and create missing categories. Never execute CSV content. Support CSV export and separate versioned full local backup/restore of cards, tree, programs, review states and history. Never overwrite data without explicit user choice.

## Docker-first development and build environment
Run every operation requiring project tools in Docker, including npm dependency installation, Expo project generation, typecheck/lint, unit and integration tests, the E2E runner and Android builds. The project must require no host node_modules/Node/Java/Gradle/SDK. Docker, Git, an editor and a separate existing device or emulator for testing the built APK are allowed. Containers serve development only. The installed offline Android app runs without a container or network. See [docker-development.md](docker-development.md). A fresh checkout with Docker must run the documented build/test commands without npm install on the host.

## First release criteria
- In airplane mode, including first launch after installation without a server, create categories, subcategories and an ordinary flashcard, import a flashcard sample, study one topic and all topics, resume a session and verify due dates and history after restart.
- Create 2 programs with different topics, frequencies, priorities and limits. Check launch, local scheduling and a single state per card. Editing a program must preserve progress.
- Verify export, backup/restore, malformed CSV validation and data preservation on failure.
- The built release Android APK must neither request INTERNET nor depend on a network. Verify the merged manifest and real scenarios in airplane mode.
- Complete automated and manual checks before release. Begin implementation only at the user's request.

## Development process with six independent subagents

Use exactly six roles throughout development. The lead agent coordinates work, preserves independent checks and creates no additional roles without approval. For tasks without UI changes, the Designer marks UI review inapplicable. Scope all other checks to the changes.

| Role | Responsibilities | Deliverable |
| --- | --- | --- |
| Programmer | Implement agreed React Native features and local TypeScript modules (FastAPI only in the future online phase). Maintain the architecture, write and update automated tests for new and changed logic, run targeted checks and address feedback from other roles. | Code changes, tests and a brief verification summary. |
| Code Reviewer | Independently review the diff without reassessing the whole project at each step. Evaluate readability, clear names, decomposition, appropriate use of OOP/SOLID, DRY, KISS, YAGNI, Clean Code, responsibility boundaries, error handling, unnecessary abstractions, security and maintainability. Confirm the code is suitable to show an employer. Do not implement features or review UI/UX. | APPROVED or CHANGES_REQUESTED with priority and file/line references. |
| QA Tester | Independently verify changed behavior and related scenarios. Run only relevant automated tests written by the Programmer and necessary regression checks. On an Android emulator or real device, check buttons, input, navigation, loading, errors, empty states, back navigation and persistence in affected flows. Never substitute unit tests for manual verification or claim actions you did not perform. | PASS or FAIL with scenarios, expected and actual results, evidence and defect reproduction. |
| UI/UX Designer | Create and maintain designs before screen implementation. Independently compare the actual UI with the agreed design for alignment, dimensions, spacing, colors, typography, visual hierarchy, consistency, usability, accessibility and component states. Inspect real screenshots or renders at relevant screen sizes. Never judge design from source alone. | APPROVED or CHANGES_REQUESTED with visual findings and specific suggestions. |
| Security Reviewer / Pentester | Independently review the threat model, authorization, validation/injection, privacy, dependencies, business logic and AI tool safety within scope. Use only safe local checks with synthetic data. Write no product code. Report severity, evidence, impact and remediation to PM and Programmer, then independently retest fixes. | PASS, FAIL, N/A or BLOCKED with confirmed findings and retest results. |
| Project Manager | Solely maintain two files, the detailed log of all agent actions (`docs/development-log.md`) and a short user checkpoint (`docs/project-status.md`). Immediately record each meaningful role response and action, updating status on significant changes. Assign scoped security tasks to the Pentester, maintain the security backlog and track Programmer fixes and retests. Write no product code and preserve independent verdicts. | Current event log and brief project status. |

### Task cycle

1. The coordinator and Project Manager record the goal, acceptance criteria, scope and task ID. At session start PM checks the log against current files and commits without rereading the entire history unnecessarily. For UI tasks the Designer first prepares or clarifies the design without editing code.
2. The Programmer implements one bounded task, adds or updates automated tests, runs targeted checks and hands over the diff.
3. The Code Reviewer independently evaluates code quality. After fixes, review only changed areas and affected dependencies.
4. The QA Tester checks changed user scenarios and a reasonable set of related regressions. The UI/UX Designer checks the final interface if changed. Checks may run in parallel after implementation. The Pentester independently checks security-sensitive areas and sends evidence to PM and Programmer. Record each role's result separately.
5. The Programmer fixes reproducible defects or substantial violations of criteria. Relevant roles retest the fix. Avoid repeating unaffected checks or blocking work over optional cosmetic preferences.
6. Completion requires code and tests from the Programmer, quality approval from the Reviewer, passing affected QA scenarios, Designer approval of changed UI and applicable Pentester review and retesting without new confirmed high/critical findings. Explicitly mark inapplicable checks N/A. If the environment is unavailable, record what remains unverified and never issue a false PASS.
7. The Project Manager records every meaningful action and response from each role in the technical log immediately, without waiting for task completion. All agents send brief interim reports. Update the checkpoint on significant changes and before pausing or finishing, covering completed work, stopping point, findings, pending checks and next steps.

### Git workflow for incremental development and atomic commits

- After a separate instruction to begin development, the Programmer and PM plan small independent stages by task ID, with dependencies and specific acceptance criteria. Start with the client skeleton, tools and testing infrastructure, then implement functional modules sequentially. Never deliver the entire project in one large commit or artificially split already completed work after the fact.
- Use meaningful feature/fix branches such as feat/lc-003-cards. Check git status, branch and current base before each task. Leave unrelated changes untouched.
- Each atomic commit covers one logically complete change such as configuration, migration, domain scenario, UI component, test improvement or fix. Include code and its necessary tests together. Never knowingly leave the main branch broken or create meaningless microcommits or commits for volume.
- Before each commit the Programmer runs targeted checks, reviews git diff --staged and includes only task files. Independent Reviewer/QA/Designer/Pentester roles accept the completed stage within scope. Address actual findings and regressions in clear follow-up commits. Confirm required verdicts before integration.
- Use Conventional Commits with a short English description, scope and task ID where needed. Examples of future steps (these commits have not yet been made) include
  - chore(repo): initialize client monorepo
  - chore(mobile): scaffold offline Android app
  - chore(test): configure unit and integration test runners
  - feat(storage): add SQLite schema and migrations
  - feat(categories): implement category tree management
  - feat(cards): add flashcard editor and persistence
  - feat(learning): integrate local FSRS scheduling
  - feat(programs): add recurring study plans
  - feat(import): support validated CSV import
  - fix(learning): preserve progress after app restart (only if this defect is actually found).
- The Project Manager immediately records the actual hash, task ID, purpose, affected modules, targeted test output and independent check status in development-log.md. Keep the latest accepted checkpoint and next step in project-status.md. Commit logically independent instructions or documentation in a separate docs commit. Preserve real chronology. Never fabricate dates, authors, evidence or artificial errors to simulate serious development.
- Local commits for an agreed stage are authorized as part of implementation. Pushing to any remote, publishing, merging into the main branch and rewriting history require separate user approval. Never use force push, reset --hard or edit another person's history without specific approval. Do not initialize Git or create a repository before a separate instruction to start implementation.

### Codex CLI quota and pauses
- The main session and all six roles share one budget. There is no separate 10% per agent. During authorized implementation, work through the agreed queue until scope is complete or the specified threshold is reached.
- Calculate the remaining percentage for both windows as 100 − usedPercent using actual data. Check before starting, before each stage, after every role response and more frequently near the threshold. At 15–20% remaining over 5 hours or 20–25% weekly, checkpoint early and avoid starting large operations. Stop large operations sooner if the reserve is at risk.
- Immediately stop development, review, testing and delegation if 10% or less remains over 5 hours OR less than 20% remains weekly. Use the reserve only for a minimal checkpoint. PM records branch, exact HEAD, accepted tasks, unfinished changes, checks, both remaining percentages, known reset times and next step in both journals.
- If actual quota data is unavailable or unreliable, never invent a percentage. Stop prolonged autonomous work at the last safe checkpoint and notify the owner. Resume from the recorded point only on a new instruction or preauthorized schedule after checking quota and project state. Avoid repeating completed work. Never try to bypass limits by switching accounts or sessions or starting new agents.

### Testing strategy

- During ordinary development run targeted unit/integration/UI checks and verify affected interconnected scenarios. Avoid a full project run for each small edit.
- Before a release, release candidate or significant final version, QA runs the entire automated suite, Android build, main end-to-end user flows and manual regression on an available device or emulator. The Code Reviewer and Designer review necessary final changes. The Pentester performs the relevant full security scan and verifies confirmed fixes. Never present a release as verified until mandatory checks pass or the user explicitly accepts known residual risk.
- The Project Manager maintains two required files. [docs/development-log.md](development-log.md) records agent actions and responses chronologically. [docs/project-status.md](project-status.md) provides a short user checkpoint for quick resumption. Mark DONE only after confirming acceptance criteria and independent checks. Start a new session by reading project-status.md and requirements. Consult task evidence in the log as needed without repeating finished work.


### The Project Manager's two files

- **`docs/development-log.md` for agents.** Append chronologically without rewriting history. Record every meaningful Designer/Reviewer/Pentester response, Programmer change (specific files/code), QA action (check and result), handoff, fix, test start/completion, error, blocker, commit and PM decision. Each role immediately sends PM a brief event after acting or receiving a result, including interim results. PM records it before the next handoff, preserving actual time and role for parallel work. Include Kyiv time, task ID, role, event, action/response, confirmed result and file/test/commit where applicable. Exclude private reasoning, routine file reads, fruitless repetitions, personal data, secrets and full transcripts.
- **`docs/project-status.md` for the user.** Maintain a short replaceable snapshot of completed and ongoing work, findings or blockers, remaining tasks and the next specific step. Use a few brief points per section without long technical detail, commands or repetition. Include update time and distinguish completed work from unverified items. Agents resume from this snapshot and consult the log for details as needed.

## V8 optional AI learning plan (deferred)

After the offline MVP and V2 question bank, plan intelligent material/topic import, free-text answer review, an adaptive assistant, mentoring/mini-interviews, card database audits and alternative explanations. Exclude these from V1 and V2. Use local Ollama for free tests, MockProvider for CI and interchangeable providers with paid APIs disabled. See [v3-ai-learning.md](v3-ai-learning.md) for details and [AGENTS.md](../AGENTS.md) for the security standard and PM/Pentester responsibilities.


## GitFlow standard approved by the owner (28.12.2026)

Mandatory for all current and future owner projects. Preserve existing branch names. Use main/master for releases and dev/develop for integration (prefer dev for new projects and allow existing develop). Never create parallel synonyms.

- Reserve main/master for accepted stable release code. The original baseline is permitted before the first release. Do no new development here. Use SemVer vX.Y.Z tags only for actual accepted releases.
- Integrate accepted tasks for the next release into dev/develop. Before each new task PM checks the base, git status, ancestry and remote-tracking refs. Keep unfinished or unverified changes out of dev. If dev is missing, create it locally from a confirmed accepted baseline without rewriting existing branches.
- Use one feature/<task-id>-<name> (existing feat/* allowed) or fix/<task-id>-<name> branch per task from current dev/develop. Make atomic Conventional Commits. After applicable Programmer, Reviewer, QA, Designer and Pentester checks, PM records acceptance and the exact SHA. Integrate only accepted changes into dev/develop under current permission rules. Never branch the next feature from an unaccepted branch.
- Create release/vX.Y.Z from dev/develop only to prepare an agreed release. Stabilize, run final tests and complete the security/UX gate. After owner approval, integrate into main/master, tag the release and sync release fixes back to dev/develop.
- Create hotfix/<name> from main/master for urgent fixes to released code. Require scoped review, QA and a security gate. After approval, integrate into both main/master and dev/develop. Never substitute hotfix branches for feature branches.
- Preserve history. Never move or delete others' changes, rewrite commits or force refs. Before migrating a legacy project, check actual branches, accepted commits, dirty tree and ancestry. Obtain separate approval for conflicting or unclear merges. Never present an old default branch or demo as a shipped release. If only dev exists (for example, before release), create main/master at the agreed release. Never label unconfirmed code as released.
- PM tracks branch/base, scope, all check results, commits and integration in the log. Keep Docker-first and security gate requirements. Push, publication, merge into main/master and history rewriting require separate approval. Follow existing approvals for other merges. Leave other people's checkouts, historical read-only audits and special two-role textbook workflows untouched.

Under the owner's decision of 29.12.2026 at 03:45 Kyiv time, independently commit accepted tasks and integrate them into local dev only via git merge --ff-only after verifying the base, clean tree and acceptance. If branches diverge, stop integration and agree on next steps. Start new feature/* and fix/* branches from current dev. Any main/master change, push, publication or history rewrite requires separate explicit owner approval.

Learning Cards transition on 28.12.2026 created dev at the last accepted SHA 5a749ea. The unfinished feat/lc-003-categories and its dirty tree were preserved. Agree on integration into dev after retesting and acceptance. Keep main at the original baseline 5d33fd3 until the first actual MVP release.

## MVP owner addendum (30 December 2026, 02:43 Kyiv)

- Add the exact restrained author credit `by Aidenyatko` at cold startup and at the bottom of the Settings screen (or the equivalent settings/about area), matching RePixel. Do not put it on every screen, the final study screen or other unrelated screens; do not prefix it with Made. Preserve the approved Apple/Notion Minimal style and both themes, with legible, subordinate typography and no overlap. Designer and QA verify the two authorized placements and absence from other screens; no new V2 scope.
- Sign the corrected MVP RC with the dedicated persistent TEST signer; a separate permanent production key is a later explicit decision, following the secure RePixel release-signing approach (not the same private key). Retain the certificate/key securely for future updates; keep private key material, passwords and signing credentials outside Git, logs and uploads. Use existing Docker-based release tooling, pass secrets securely, verify APK signature, expected package and ABI, and record only public certificate fingerprint and artifact hash. Treat the existing temporary-test-key RC as a separate signing identity; warn of possible install-over incompatibility and back up user data before any uninstall. Never publish or merge into main without owner approval.
- PM: this is a newly authorized LC-006d MVP acceptance requirement. Read it before final acceptance and the corrected RC build, update the current acceptance checklist and obtain independent Programmer, Reviewer, QA, Designer and Pentester verdicts. Respect the existing quota stop, do not start V2.
