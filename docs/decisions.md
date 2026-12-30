# Decisions and open questions

## Current decisions superseding historical initial scope
[Product roadmap](product-roadmap.md) is the agreed release order and scope. V1-only work; no multiple-choice/test bank or tags in MVP interface/export, durable local data and test signing, EN/UK/RU UI, splash and Settings credit only. Six independent roles plus coordinator (not five). Client-independent future backend, separate clients/admin, V4 monetization and V8 AI. All later milestones require approval. Prior 23 December entries are historical and do not override these decisions.

## Confirmed by the owner (23.12.2026)
- Android, React Native/TypeScript, one local profile and fully offline operation. Use local SQLite. Reserve PostgreSQL and FastAPI for the future online version. Exclude backend, authentication, network APIs and synchronization from the MVP.
- Use two repositories, a client monorepo for Android and later web and desktop, and a separate microservice backend. Reuse the shared TypeScript core, storage contracts and compatible UI components. MVP modules run locally without separate servers.
- Support arbitrary tree depth in the model. Limit the MVP interface to categories and subcategories.
- Saved study programs include topics, priority, frequency/schedule, session limits and local reminders. FSRS controls individual card due dates independently of program schedules.
- Support self-check and multiple choice cards, CSV with preview, export and full local backups, search, progress and statistics. Agree separately on design, name and logo.
- Five roles, two journals, targeted regression and full verification before release. Begin implementation only on separate instruction.

## Architecture and implementation details
See [architecture.md](architecture.md). Proposed libraries include Expo, Expo Router, Zustand, React Hook Form, Zod, SQLite, ts-fsrs, Jest, RNTL and Maestro. Verify specific compatible Expo/React Native/Hermes versions and fully local FSRS execution before installation. Account for database UUIDs, profile boundaries, migrations, UTC, format versions, repository interfaces and review history. Avoid premature synchronization.

## Open questions before implementation
1. Approve design, navigation, name and logo.
2. Verify compatible library versions and specific FSRS parameters (including desired retention and learning steps).
3. Clarify program settings and CSV/backup UX when designing screens while preserving agreed requirements.
4. Separately agree on authentication, exact microservice scope, API and synchronization protocol for the future online phase. Choose web/desktop shells and storage adapters separately.
