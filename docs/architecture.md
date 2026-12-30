# Architecture — Learning Cards

## Current architecture authority
See [product roadmap](product-roadmap.md) for final release order and cross-platform contract. The offline V1 uses SQLite, TypeScript domain/FSRS, three interface locales, no auth/backend/network. Later clients reuse existing domain code where feasible with runtime adapters; backend is client-independent and microservice boundaries and stack remain design decisions. Later web is installable PWA, Telegram and wearables separately versioned, with iOS/watchOS readiness and compatible shared APIs. Keep local-first data, idempotent review outbox, durable sync at cold entry and Finish/reconnect, version migrations and conformance fixtures. No backend or client code beyond V1 now.

**Decision of 23.12.2026. Architecture agreed, coding has not begun.**

## Target device and phases
The first release is a fully offline Android app. Later, provide the same features in browser and desktop clients, then add optional online operation. Android requires no running Python/Node server. Exclude networking, server calls, authentication and synchronization from the MVP. Preserve offline operation even after introducing a server.

## Two repositories
1. learning-cards-app is the shared client monorepo. Start with apps/mobile (React Native/Expo), adding apps/web and apps/desktop later. Avoid empty applications or placeholders solely for future platforms.
2. learning-cards-backend is a future separate FastAPI/Python and PostgreSQL repository with independent microservices. Defer implementation and remote repository creation to a separate task. Exclude the server from local builds.

Proposed layout of the first repository
- apps/mobile handles app composition, navigation and platform adapters.
- packages/core provides shared types, domain contracts, validation and errors.
- packages/cards, packages/categories, packages/learning and packages/programs contain independent domain modules and use cases.
- packages/storage provides repository interfaces, an Android SQLite adapter and migrations. Add desktop/web adapters later.
- packages/statistics, packages/import-export and packages/notifications are separate modules with platform ports.
- packages/ui holds reusable components and design tokens where sharing across platforms is practical.
- docs and examples contain instructions, decisions, criteria, CSV and journals.

These module boundaries operate within the Android app without separate processes. Future server microservices will have distinct responsibilities for cards and categories, reviews/programs, users and synchronization. Refine service composition and contracts during the online phase. Never simulate microservices with local HTTP servers. Share TypeScript code across the three clients. Python services must avoid a parallel incompatible FSRS implementation. For future synchronization, identify authoritative state and verify compatibility through versions and test vectors.

## Technology stack
Use React Native, Expo, TypeScript, Expo Router, Zustand for UI state, React Hook Form + Zod and SQLite (expo-sqlite or a compatible local adapter, subject to SDK verification). Check the TypeScript FSRS ([ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs)) version and Hermes compatibility before implementation. Require no Node.js runtime on the phone. Use Jest, React Native Testing Library and Maestro, with GitHub Actions for typecheck, lint, tests and APK builds (CI can download dependencies, while the installed release runs offline). Reserve FastAPI, PostgreSQL, SQLAlchemy 2, Alembic, Pydantic, Docker and REST/OpenAPI for the future backend. Do not install the backend stack for the MVP.

## Docker-first development and build environment
Run every operation requiring project tools in Docker, including npm dependency installation, Expo project generation, typecheck/lint, unit and integration tests, the E2E runner and Android builds. The project must require no host node_modules/Node/Java/Gradle/SDK. Docker, Git, an editor and a separate existing device or emulator for testing the built APK are allowed. Containers serve development only. The installed offline Android app runs without a container or network. See [docker-development.md](docker-development.md). A fresh checkout with Docker must run the documented build/test commands without npm install on the host.

## Architectural rules
Separate domain/application/persistence/presentation. Depend on contracts without coupling to the platform database or UI. Test algorithms and learning rules without a phone. SQLite is the single source of truth. Use transactions, migrations, foreign keys and indexing on due_at and category_id. Give all important entities stable UUIDs, profile_id and timestamps. Store UTC, schema and algorithm versions and attempt history. Design for future sync compatibility without implementing synchronization early. Exclude network analytics, external fonts/images, mandatory authentication, requests and INTERNET permission from the release APK. Verify the actual manifest, dependencies and offline operation.

## Logical data model (no DDL)
- profiles holds one local UUID profile without credentials.
- categories includes id, profile_id, parent_id (nullable) and name. Prevent cycles and duplicate names under one parent. Support arbitrary schema depth with category/subcategory UI in the MVP.
- cards includes id, profile_id, category_id, type, term/question, answer, explanation and legacy tags/tag relationships retained only for non-destructive storage/backup compatibility. No MVP tag UI, search or CSV export.
- answer_options includes card_id, option and correctness flag. Prevent duplicates and require exactly one correct answer per quiz question.
- review_states includes profile_id, card_id, due_at, FSRS state, parameters and version. Keep one state per card per profile.
- review_history includes id, card_id, profile, time, rating, mode and version. Free practice leaves FSRS unchanged.
- study_programs includes id, profile_id, name, active, schedule and card/time limit. program_topics includes program_id, category_id, relative priority and frequency. Store selected descendants according to program rules and allow multiple programs. study_sessions tracks session state and progress. Programs do not own cards.
- backups uses a versioned portable file format independent of SQLite. Restore atomically after validating data.

## Future platforms
The web/PWA uses the shared domain core and browser storage adapter; installable desktop-like PWA, not a separate native desktop executable. Mobile iOS, Wear OS, watchOS, Telegram and browser extension need separate presentation/integration adapters where required, shared client-agnostic API and domain conformance tests. Reuse source code rather than duplicate rules when feasible. Future online microservices retain local mode and design account isolation, authentication, sync conflict handling and schema migration separately. Reconcile TypeScript shared-domain services with prior FastAPI/PostgreSQL proposal before implementation.

## Verification
During development run targeted unit and integration tests, plus manual and Maestro UI checks for affected scenarios. Before release run full regression, build the APK and verify airplane mode, absence of INTERNET permission, persistence/import/restore, program scheduling and FSRS persistence. Record separate results from six roles as described in AGENTS.md.

## V8 optional AI service (deferred)

V1/V2 preserve the offline contract and local FSRS. In V8 an optional AI service (FastAPI proposed) uses LLMProvider (local Ollama + mock, optional hosted providers later) independently of UI/card schema/review state. AI drafts and grading require user confirmation. A phone/emulator may access a local dev endpoint on the user's PC without API fees. See [v3-ai-learning.md](v3-ai-learning.md) for features, CSV compatibility, tests and privacy/security. Exclude this from MVP implementation.
