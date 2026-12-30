# Learning Cards for Android

## 1.0.1 - TEST build 6 - local release preview - 30 December 2026

- Fix the missing approved logo on the normal Library screen; preserve the identical artwork across the four primary tabs and launcher. Retain the author credit in Settings.
- Prepare an English portfolio README with direct release APK download, logo, sample data, seven real emulator screenshots and engineering overview.
- Docker ARM64 build and 13 mobile checks passed; 58 prior core checks remain applicable because core logic is unchanged. In-place installation over TEST build 5 retained the existing demo data. No full independent regression claimed. Publication is paused pending owner approval.

## 1.0.1-rc.2 - TEST build 5 - 30 December 2026

- Place the approved SovaDeck owl next to the Home, Library, Statistics and Settings screen headings. Keep only by Aidenyatko at the bottom of Settings.
- Reuse the unmodified approved logo at startup and in the app; the Android adaptive foreground contains identical original pixels centered on a larger transparent canvas so the system mask has more clearance. Android controls the outside launcher icon shape.
- Docker typechecks and 71 automated tests (58 core, 13 mobile) passed. ARM64 APK build, dedicated test certificate, app label, adaptive launcher and embedded logo resources verified. Owner will verify visual appearance and in-place update. Not published.

## 1.0.1-rc.1 - TEST build 4 - 30 December 2026

- Rename the published MVP's next candidate to SovaDeck. Add the owner-approved owl logo to Android launcher and installer resources, cold startup and the bottom of Settings. Keep the author credit by Aidenyatko and 1500 ms startup minimum.
- Preserve the application ID, SQLite database name, schema, scheduling and signing identity. Update the reminder title. No new features, dependencies or network permissions.
- Docker typechecks and 70 automated tests passed (58 core, 12 mobile); ARM64 release and QA builds succeeded. Release APK signature, app label, launcher resources, ABI and offline permissions verified. Owner requested personal visual and installation testing. Not yet accepted or published.

## 1.0.0 · TEST build 3 · 30 December 2026

Signed ARM64 build for local review. Library still searches all cards. Open a topic to search its terms, answers and explanations directly. The separate Topic filter button has been removed. The Settings credit sits above the tab bar when space allows and scrolls with the page when needed.

Targeted Android checks passed, including data retention during the update. Compact layouts and enlarged text remain unverified. Security review and full regression were waived for this test build.

## 1.0.0-rc.1 · Build 2 · 30 December 2026

**Local ARM64 test candidate accepted for owner review.** This build has not been published.

- Choose English, Ukrainian or Russian in Settings. The first launch follows your device language when supported and otherwise uses English. Your cards stay in their original language.
- Cold startup shows the app name, logo and author credit. The credit also appears at the bottom of Settings.
- Choose topics, study mode and limits before starting a session. Finishing early counts only the cards you answered.
- CSV exports omit tags. Use a full backup to retain older tag data and study history.

An offline emulator update preserved study progress. Restoring a full backup reproduced all 11 data tables. On compact screens with large text, the Russian Home label can sit slightly lower than adjacent labels. TalkBack and every language and theme combination have not been verified.

The APK uses a dedicated test certificate. Older builds signed with another key cannot update in place. Keep the installed app until you have verified a full backup. Android removes local data on uninstall.
