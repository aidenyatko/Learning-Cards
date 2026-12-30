# Learning Cards

**MVP v1.0.0 — owner-approved portfolio release.** [Download the verified Android ARM64 APK](https://github.com/aidenyatko/Learning-Cards/releases/download/v1.0.0/Learning-Cards-MVP.apk). The distributed APK is the accepted build 3 (`1.0.0-rc.1`), signed with the dedicated persistent test certificate. No store publication or production signing is claimed. All post-MVP functionality is deferred.
## License

Original project code and documentation are source-available under [PolyForm Noncommercial 1.0.0](LICENSE). Preserve the attribution in [NOTICE](NOTICE). Third-party materials keep their own licenses; see [third-party notices](THIRD_PARTY_NOTICES.txt). Commercial use outside permitted purposes requires separate written authorization. This is not an OSI-approved open-source license.


Working title for a personal app for studying with flashcards and quizzes, preparing for interviews and reviewing material with FSRS. The Android MVP runs entirely offline with one local profile, SQLite, study programs, categories and subcategories, CSV, statistics and local reminders.

**Selected architecture** uses React Native + Expo + TypeScript. A monorepo shares client logic with future web/desktop clients. A separate future client-independent microservice backend is planned; final stack and shared-domain service boundaries require owner approval. The MVP excludes backend development and network dependencies.

- [MVP requirements](docs/requirements.md)
- [Architecture](docs/architecture.md)
- [Decisions and open questions](docs/decisions.md)
- [Agent instructions](AGENTS.md)
- [Current status](docs/project-status.md)
- [MVP flashcard sample](examples/flashcards.csv)
- [Mixed card fixture for rejection tests](examples/cards.csv)

## Study sessions

Leaving the study screen or temporarily switching apps keeps a session available in the running app. Explicit finish, a time limit or the next cold application launch closes the queue. Cold recovery uses the last committed answer time, or the start time for an empty session, because Android may give no termination callback. A retained runtime can still resume until the next cold launch.

Every committed program answer counts once towards the local week starting on Monday, including repeated cards, mistakes, practice and partial sessions. Retrying a saved answer adds no credit. Practice leaves FSRS unchanged. The weekly target equals the planned sessions per week multiplied by cards per session. Timed programs use an independent target of 1–100 cards per session (default 20), without changing the timer.

Partial sessions leave unanswered cards eligible. SQLite migration 007 and backup format 4 retain the planned count. For earlier databases and backups (formats 1–3), the surviving queue is the only available estimate of the original plan, particularly for expired timers.

## LC-001 scaffold verification

From the project root, run the following with Docker Compose v2

```sh
docker compose build check
docker compose up --abort-on-container-exit --exit-code-from check check
```

Rebuild after changing files. The initial build downloads the Node image and
installs TypeScript from the lockfile. The offline service installs dependencies
from the image cache into a named volume, type-checks the storage and category
packages and tests SQLite and category path handling.
For a separate type check after the first service run, use `docker compose run --rm check npm run typecheck`.
No host Node installation is required.

### JS and TypeScript linting

Run the following from the project root

```sh
docker compose run --rm --build lint
```

A separate image installs Biome 2.6.12 from `tools/lint/package-lock.json`.
Networking is disabled at runtime. The linter checks JS, CJS, TS and TSX files in
`apps/mobile`, `packages`, `tests` and `tools/fsrs-smoke`. Errors and warnings
cause a nonzero exit code. Informational suggestions remain in the summary.
Host files stay unchanged. Linting runs separately from `check`.

## Mobile app

Build for the x86_64 test emulator from the project root

```sh
docker compose run --rm --build mobile
```

Docker installs dependencies from the root lockfile, bundles the original
SQL from `packages/storage/migrations` as a local asset, checks TypeScript
and runs theme selection and contrast tests offline. To run these checks without building an APK, use
`docker build --target checked -f apps/mobile/Dockerfile .`.
The Android build requires network access for Gradle dependencies, NDK and CMake.
For ARM64, run `docker compose run --rm --build -e LC_ABI=arm64-v8a mobile`.
Both filenames below gain the suffix `-arm64-v8a` before `.apk`.
The build uses a temporary key for both local APKs with bundled JS.
For an RC, separately sign the non-debug build with the persistent TEST
identity outside the build container and verify its certificate and APK hash.
Keep credentials outside Git and logs. A different signer prevents an
in-place update. Uninstalling deletes local data and requires explicit
approval and a verified backup.

| File in `artifacts/mobile/` | Package | Purpose |
| --- | --- | --- |
| `learning-cards-release.apk` | `com.learningcards.mobile` | First launch in airplane mode with debugging disabled |
| `learning-cards-qa.apk` | `com.learningcards.mobile.qa` | Separate debuggable build for checks via `run-as` |

Before export, checks verify signatures, package names, bundled JS, debugging mode,
absence of INTERNET and disabled Android Auto Backup in both manifests.
At startup the app opens `files/SQLite/learning-cards.db`,
applies missing migrations and recovers unfinished study sessions on cold launch.
The connection stays open until the database component unmounts or retries.
Startup opens Home. Library, Statistics and Settings share the navigation
bar. Back follows tab history. Labels follow the saved interface language
or the device language (English, Ukrainian or Russian), with English as fallback.
Choose light, dark or system theme in settings. The choice is stored
on the device in `expo-sqlite/kv-store` and survives a restart.

For QA, use only the separate test package on the emulator.
After successful launch, stop the app and use
`run-as com.learningcards.mobile.qa` to inspect the file before and after restart.
To test failure handling with the app stopped, temporarily rename the file
to an unused name in the same directory and create an empty directory at the original path.
Open the app, wait for the error message, remove only that
empty directory, restore the original filename and tap «Повторить».
«Главная» should open with the «Открыть библиотеку» button.

## Verifying FSRS and the Hermes compiler

Run the following from the project root

```sh
docker compose build fsrs-smoke
docker compose run --rm fsrs-smoke
```

A separate Linux x86-64 service downloads build dependencies from
`tools/fsrs-smoke/package-lock.json`. The main `check` service does not use them.
Networking is disabled at runtime. The check compares React, React Native and
expo-sqlite versions against Expo and the Hermes compiler against React Native. Then esbuild creates
an ES2019 browser bundle with ts-fsrs. Node runs it with a fixed clock
and verifies that Again schedules a new card for review sooner than Good.
Hermes compiles the same bundle to HBC. Bytecode execution, on-device SQLite
and offline APK launch require separate Android verification.

## Diagnostic APK for the x86_64 emulator

```sh
docker compose run --rm --build android-smoke
```

The build uses the same lockfile, a local Expo template, Android SDK 37.0
and a named Gradle cache volume. Network access is required to download images and
dependencies. In every new container Gradle also downloads
NDK 27.1.12297006 and CMake 3.22.1. After verifying the signature, package name and
absence of the INTERNET permission, the script copies the release APK to
`artifacts/android-smoke/learning-cards-smoke.apk`.

The separate `com.learningcards.offlinesmoke` app provides diagnostics.
Each build receives a temporary test key. If signatures differ, reinstalling
requires uninstalling the previous diagnostic package
from the test emulator. On first launch in airplane mode, check the screen for
`Hermes OK`, `FSRS Again +60s`, `FSRS Good +600s` and `SQLite <версия> OK`.
The SQLite check writes a due date to an in-memory database and reads it back.
Verify persistence across launches and user scenarios separately.
