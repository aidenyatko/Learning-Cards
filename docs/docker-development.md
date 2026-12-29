# Docker-first development — Learning Cards

**Binding owner decision of 23.12.2026, 01:00.** Applies to the current LC-001 task and subsequent phases. Product development is authorized. Never install project dependencies on the host OS.

## Goal and boundaries
- Maintain a reproducible client monorepo on any PC with Docker/Compose and Git. Keep Node.js/npm, Expo tooling, TypeScript, Java/JDK, Gradle, Android SDK and build-tools in containers. Pin compatible tool versions and use a lockfile. CI uses the same commands/image.
- Do not run npm install, npm ci, npx or npm run for builds/tests on the host (including creating local node_modules), or install Android SDK/Java for this project. Editing source and working with local Git on the host are allowed. Leave other projects and global Node, Java and SDK installations untouched.
- An existing Android emulator or physical device may be used for manual UI/UX checks of the built APK. If E2E requires a container, use a restricted ADB connection to an already provided emulator/device. Never run privileged Docker, mount the Docker socket or disable security for access. If verification is unavailable, mark NOT_VERIFIED and avoid unauthorized host tool installation.
- The Android app runs without Docker or FastAPI. The release APK works completely offline without INTERNET permission. Internet access is allowed for checking and downloading official build dependencies inside a container only, never for the installed app at runtime.

## Proposed LC-001 implementation
1. Check Docker/Compose availability and access. If Docker Desktop is installed with the engine stopped, record this and restore operation within existing permissions. Never install a third-party runtime without approval.
2. Add a Dockerfile with pinned Node/npm versions and a separate build stage/service with compatible JDK, Android SDK and Gradle wrapper per Expo/RN requirements. Use official base images and package sources. Verify host architecture.
3. Add compose.yaml, .dockerignore and a README with commands for starting containers, installing dependencies, typecheck, lint, tests and APK builds. The Programmer selects service names and exact commands and verifies them by running them.
4. Host source files may be mounted for editing. Keep node_modules and npm/Gradle caches in scoped named volumes or the Docker image. Keep dependencies out of the host project root. Track container-generated package-lock.json and configuration files in Git. Export APKs and reports to a separate artifacts/ directory via bind mount or docker cp. Keep secrets and signing keys out of images and logs.
5. Stop ongoing local npm commands. If node_modules existed before this decision, exclude it from Git and never use it. Avoid uncontrolled process interruption. Remove old generated dependencies safely and separately only after confirming nobody needs them. Never delete other projects' source files or caches.
6. The Programmer creates a minimal Docker setup and tests in a separate atomic commit. The Reviewer checks reproducibility, security and volume layout. QA runs Docker build/test and verifies that host npm was unnecessary. The Designer defers visual review until UI exists. PM records the decision, actual commands/results, 10% reserve and next step. Establish a working container scaffold or explicitly record the blocker before continuing LC-002/003.

## Acceptance
- A host with Docker and Git can run the documented commands, execute tests and produce the APK without installing npm packages or the Android build toolchain on the host.
- Docker build uses lockfile, no secret leakage, no privileged/container socket mounting; node_modules isolated from host.
- The release APK still works without a network or server. Perform actual UI tests on an available device/emulator without false PASS results.
