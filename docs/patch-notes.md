# Learning Cards for Android

## 1.0.0 · TEST build 3 · 30 December 2026

Planned for local review, verification pending. The author credit in Settings will sit above the tab bar when space allows and scroll with the page on smaller displays or with larger text.

## 1.0.0-rc.1 · Build 2 · 30 December 2026

**Local ARM64 test candidate accepted for owner review.** This build has not been published.

- Choose English, Ukrainian or Russian in Settings. The first launch follows your device language when supported and otherwise uses English. Your cards stay in their original language.
- Cold startup shows the app name, logo and author credit. The credit also appears at the bottom of Settings.
- Choose topics, study mode and limits before starting a session. Finishing early counts only the cards you answered.
- CSV exports omit tags. Use a full backup to retain older tag data and study history.

An offline emulator update preserved study progress. Restoring a full backup reproduced all 11 data tables. On compact screens with large text, the Russian Home label can sit slightly lower than adjacent labels. TalkBack and every language and theme combination have not been verified.

The APK uses a dedicated test certificate. Older builds signed with another key cannot update in place. Keep the installed app until you have verified a full backup. Android removes local data on uninstall.
