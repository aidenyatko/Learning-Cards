<div align="center">
  <img src="apps/mobile/assets/sovadeck-logo.png" width="112" alt="SovaDeck owl logo"/>
  <h1>SovaDeck</h1>
  <p><strong>Learn at your own pace. Remember what matters.</strong></p>
  <p>Offline flashcards and spaced repetition for Android, by Aidenyatko.</p>
  <p>
    <a href="https://github.com/aidenyatko/Learning-Cards/releases/latest/download/SovaDeck.apk"><strong>⬇ Download APK</strong></a>
    · <a href="https://github.com/aidenyatko/Learning-Cards/releases">Releases and checksums</a>
    · <a href="examples/demo-flashcards.csv">Sample deck</a>
  </p>
  <p><strong>Android · Offline-first · FSRS · SQLite · EN / UK / RU</strong></p>
</div>

No account, network connection, or subscription required. SovaDeck (formerly Learning Cards) is a local-first Android portfolio application with a dedicated persistent TEST signing identity. It is distributed through GitHub, not Google Play.
## Screenshots

<table>
  <tr>
    <td align="center"><strong>Daily study</strong><br/><img src="docs/screenshots/home.png" width="240" alt="Home with due and new cards, study program and SovaDeck branding"/></td>
    <td align="center"><strong>Topic library</strong><br/><img src="docs/screenshots/library.png" width="240" alt="Library with nested topics, global search and the SovaDeck logo"/></td>
    <td align="center"><strong>Flashcard review</strong><br/><img src="docs/screenshots/study-answer.png" width="240" alt="Revealed question, answer, explanation and remembered or forgot controls"/></td>
  </tr>
  <tr>
    <td align="center"><strong>Session setup</strong><br/><img src="docs/screenshots/session.png" width="240" alt="Session topic, review mode and card limit"/></td>
    <td align="center"><strong>Progress</strong><br/><img src="docs/screenshots/statistics.png" width="240" alt="Review statistics, difficult topics and activity calendar"/></td>
    <td align="center"><strong>Dark mode and languages</strong><br/><img src="docs/screenshots/settings-dark.png" width="240" alt="Dark theme, language selection and author credit"/></td>
  </tr>
</table>

Actual screenshots from SovaDeck on an Android test emulator, populated with synthetic demo cards. [See import and backup screen](docs/screenshots/transfer.png).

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

If updating from Learning Cards or an earlier SovaDeck build signed by the same TEST certificate, install over it. Export a backup before uninstalling or changing signing identity.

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

The branding release preserves the original offline storage and scheduling logic. The 1.0.1 candidate uses the same persistent test signing certificate, with 58 core and 13 mobile automated tests. Android screenshots are taken from the actual updated test emulator. Full independent manual regression and compact/enlarged-text layout checks are not claimed for this branding-only revision. See [patch notes](docs/patch-notes.md) for evidence and limitations.

## License and author

Created by **[Aidenyatko](https://github.com/aidenyatko)**. Original project code and documentation are source-available under [PolyForm Noncommercial 1.0.0](LICENSE). Preserve the [required attribution notice](NOTICE). Commercial use outside the license's permitted purposes requires separate written authorization. Third-party software retains its original licenses; see [third-party notices](THIRD_PARTY_NOTICES.txt).
