# Learning Cards

**Offline flashcards and spaced repetition for Android.** Organize what you want to learn, review it at the right time, and keep your learning history on your device.

[**Download APK — v1.0.0 (ARM64, 20.7 MiB)**](https://github.com/aidenyatko/Learning-Cards/releases/download/v1.0.0/Learning-Cards-MVP.apk) · [Release notes and SHA-256](https://github.com/aidenyatko/Learning-Cards/releases/tag/v1.0.0) · [Try the sample deck](examples/demo-flashcards.csv)

No account, network connection or subscription is required. The published binary is the verified MVP build 3, Android version `1.0.0-rc.1`, signed with a dedicated persistent TEST certificate. It is a GitHub portfolio release, not a Google Play listing.

## Screenshots

<table>
  <tr>
    <td align="center"><strong>Daily study</strong><br/><img src="docs/screenshots/home.png" width="240" alt="Home with due and new cards, completed session message and study program"/></td>
    <td align="center"><strong>Topic library</strong><br/><img src="docs/screenshots/topic.png" width="240" alt="Backend topic containing three flashcards and scoped search"/></td>
    <td align="center"><strong>Flashcard review</strong><br/><img src="docs/screenshots/study-answer.png" width="240" alt="Revealed question, answer, explanation and remembered or forgot controls"/></td>
  </tr>
  <tr>
    <td align="center"><strong>Session setup</strong><br/><img src="docs/screenshots/session.png" width="240" alt="Session topic, review mode and card limit"/></td>
    <td align="center"><strong>Progress</strong><br/><img src="docs/screenshots/statistics.png" width="240" alt="Review statistics, difficult topics and activity calendar"/></td>
    <td align="center"><strong>Dark mode and languages</strong><br/><img src="docs/screenshots/settings-dark.png" width="240" alt="Dark theme, language selection and author credit"/></td>
  </tr>
</table>

Actual screenshots of the published build on an Android test emulator, populated with synthetic demo cards. [See import and backup screen](docs/screenshots/transfer.png).

## What it does

- **Flashcards and categories:** create, edit and group plain-text cards into nested topics. Search questions, answers and explanations across the library or within a topic.
- **Spaced repetition:** FSRS schedules reviewing cards based on remembered or forgotten responses. A practice mode does not change scheduled review dates.
- **Study programs:** choose topics, priorities, study days, card or time limits, and weekly targets; optionally enable local reminders.
- **Progress:** see due cards, challenging topics, activity and answer history. Committed answers are retained when a session is interrupted.
- **Data portability:** UTF-8 CSV import with a preview and duplicate detection; export cards or create and restore JSON backups with review progress.
- **Offline-first:** SQLite, no backend dependency, light/dark/system themes, English, Ukrainian and Russian interface languages.

## Try it in a minute

1. Download the ARM64 APK using the link above and install it on a compatible Android device.
2. Download [the demo CSV](https://raw.githubusercontent.com/aidenyatko/Learning-Cards/main/examples/demo-flashcards.csv), then open **Library → Import and export → Import CSV**.
3. Select the file, confirm the preview, and open **Home → Start session**. Choose a topic and review the cards.

If updating from build 2 signed by the same TEST certificate, install over it. Export a backup before uninstalling or changing signing identity.

## Engineering overview

| Area | Implementation |
|---|---|
| Mobile UI | React Native, Expo Router, TypeScript, Kotlin Android modules for local files and reminders |
| Persistence | SQLite (expo-sqlite), versioned SQL migrations, transactional study-state changes, JSON backup/restore |
| Learning logic | `ts-fsrs`, deterministic review scheduling, review and practice modes |
| Architecture | Workspaces monorepo; UI separated from category and storage packages |
| Quality | Docker-based builds and tests, manual Android QA, signature and upgrade checks |

```text
apps/mobile/          Expo screens, UI and Android integrations
packages/categories/ Category hierarchy and path handling
packages/storage/    SQLite access, migrations, scheduling, import and backup
examples/            Portable CSV samples
tests/               Domain and integration tests
docs/                Architecture, requirements, release and development guides
```

The MVP is intentionally local-only. A cloud backend, multi-device sync, browser and smartwatch clients, and AI generation are not part of this release.

## Development and verification

Use Docker Compose v2 from the project root. No local Node dependency installation is required.

```sh
docker compose build check
docker compose up --abort-on-container-exit --exit-code-from check check
docker compose run --rm --build lint
```

For Android build details, signing, emulator testing and FSRS smoke tests, see the [development guide](docs/development-guide.md) and [Docker development](docs/docker-development.md). Read the [architecture](docs/architecture.md) for design decisions and the [requirements](docs/requirements.md) for acceptance criteria.

MVP build 3 passed 58 Docker tests, targeted Android QA and in-place data retention checks, review and light/dark design verification. The final UI-only iteration did not repeat the full security review or regression suite; compact layouts and enlarged text were not reverified. Git history secret scanning found no leaks at the initial licensing commit. See [patch notes](docs/patch-notes.md) for detailed evidence and limitations.

## License and author

Created by **[Aidenyatko](https://github.com/aidenyatko)**. Original project code and documentation are source-available under [PolyForm Noncommercial 1.0.0](LICENSE). Preserve the [required attribution notice](NOTICE). Commercial use outside the license's permitted purposes requires separate written authorization. Third-party software retains its original licenses; see [third-party notices](THIRD_PARTY_NOTICES.txt).
