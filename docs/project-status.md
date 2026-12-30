# Learning Cards — project status

## Owner release authorization - 30 December 2026

The owner approved the portfolio README and publication of SovaDeck 1.0.1. The release source archive passed a Gitleaks scan with no detected secrets; its signed ARM64 APK hash matched the verified artifact. This authorization is confined to version 1.0.1, dev/main and its GitHub release. Earlier pause and preview-only statements below describe historical decisions. No V2 work authorized.

## SovaDeck 1.0.1 local release preview - 30 December 2026

Runtime commit 6fe52f0536991e695ba0656fec2212c9e487f29b, versionCode 6 and versionName 1.0.1. Fixed the missing owl on the ordinary Library screen. ARM64 Docker build succeeded with 13 mobile checks; the unchanged core passed 58 checks on the preceding build. Dedicated TEST signer, application ID and offline manifest remain unchanged. Installed over build 5 on an Android emulator; existing sample data and progress were retained. Real screenshots confirm branding on all four main screens. Signed APK SHA-256 e760b1b50c91a19a4998215ba10c477aa74022a0a384fba038e9b79c813418a6. Owner paused publication pending portfolio README review. All work remains local; no stable merge, tag, push, publication or V2 changes.

## SovaDeck branding correction - 30 December 2026

Owner asked to place the identical logo beside top-level screen headings, remove the Settings footer logo, and correct adaptive-mask cropping. Runtime commit c2947e479b95b00d06cdd1ca9908e80457837eb9; TEST build 5 (1.0.1-rc.2). Pixel-equality test verifies the padded launcher asset preserves original artwork. Docker 71/71 and both typechecks passed; ARM64 release/QA build successful. Dedicated signer fingerprint unchanged, offline permissions and existing application ID verified. Signed APK SHA-256 9a8a5f64a96f0ef58160357d81d0e06f619262699ee45cdd614ff821d6c43fc0. Owner requested personal visual/device validation rather than independent manual QA in this narrow iteration. Await owner acceptance. No stable merge, push, publication, schema or V2 changes.

## SovaDeck branding candidate - 30 December 2026

Local branch fix/lc-sovadeck-branding, runtime commit dad912e8de26581b8b951a23f9c78364fee5dd56. Owner approved the SovaDeck name and owl logo and requested direct implementation without Codex CLI, automated tests/build only, then personal visual review. Docker core 58/58 and mobile 12/12 passed, with successful ARM64 build. TEST build 4 signed with the same dedicated certificate; package com.learningcards.mobile, version 1.0.1-rc.1, adaptive launcher resources and offline manifest verified. Signed APK SHA-256 597ceaae04e501e5247825f4213d4e7e280e43af29310cbbe120bf4c6eb97645. No device installation or full independent role acceptance claimed. Await owner approval before integration/publication. No V2 changes.

## LC-006e local RC integration · 30 December 2026

Local `dev` and existing `release/v1.0.0` advanced by fast-forward to `b784518d4bcf987fed1e9749383884b62aebc3f1`. The dev worktree at `.codex-local/dev-integration` is clean. Both journals remain uncommitted in the original checkout. TEST build 3 awaits owner approval as a scoped MVP RC. Security review and full regression were waived. Compact layouts and enlarged text remain unverified.

## LC-006e accepted for local TEST review · 30 December 2026

PM PASS for the owner-approved targeted scope on `fix/lc-006e-settings-credit` at `15e1ed44db15ad5f2649423da9684ce588e9a40c`. Docker 58/58, final review, targeted Android QA including in-place data retention and Designer checks in both themes at 1080 × 2400 passed. Compact layouts and enlarged fonts remain unverified. Owner waived security review and full regression. Signed ARM64 TEST build 3 awaits owner review. No stable release.

## LC-006e signed TEST build 3 · 30 December 2026, 14:02 Kyiv

Scoped search changes remain uncommitted on `fix/lc-006e-settings-credit` at `be310e0a5405ec3c5280474f77cba6adc7477e68`. Programmer Docker checks passed 58/58. UI code review and QA Docker checks passed. Signed ARM64 TEST build 3 succeeded with SHA-256 `e7c39016739b5a06b7313588db38c60593d631e6dceba53535fd6de50f46500f`. The owner waived security review and full regression for this iteration. Targeted Android QA, design verification, tests and documentation review, and PM acceptance remain pending.

## LC-006e resumed · 30 December 2026, 13:49 Kyiv

The coordinator reported a one-time owner waiver of the reserve for this continuation. Remaining quota was 10% five-hour and 73% weekly, with reset epochs 1798644508 and 1799212853. Branch `fix/lc-006e-settings-credit` remains at `be310e0a5405ec3c5280474f77cba6adc7477e68`, based on dev `b048ac7f2a11aadd9fe50789cb156df01b3bd9a7`. LC-006d remains the accepted baseline. Scoped search, targeted Docker checks, independent verdicts and signed ARM64 TEST build 3 remain pending. Both dirty journals are preserved.

## LC-006e quota stop · 30 December 2026

Latest recorded quota is 10% five-hour and 73% weekly remaining. Development and tests stopped at the five-hour threshold. HEAD remains `be310e0` on `fix/lc-006e-settings-credit`. Only the two journals are dirty. Scoped search, independent acceptance and signed ARM64 TEST build 3 remain pending. Reset epochs are 1798644508 and 1799212853. Resume on owner instruction after verifying both windows.

## LC-006e search checkpoint · 30 December 2026

`fix/lc-006e-settings-credit` HEAD `be310e0a5405ec3c5280474f77cba6adc7477e68`. LC-006d remains accepted. Both dirty journals preserved. Search implementation and checks pending. Resume with global Library search, remove the Topic filter button and add read-only term, answer and explanation search within the opened topic. Run targeted Docker checks before signed ARM64 TEST build 3. PM acceptance pending. Remaining 11% five-hour and 73% weekly, reset epochs 1798644508 and 1799212853.

## LC-006e paused before build · 30 December 2026, 13:33 Kyiv

`fix/lc-006e-settings-credit` HEAD `be310e0a5405ec3c5280474f77cba6adc7477e68` includes the adaptive Settings credit and versionCode 3. LC-006d remains the accepted TEST baseline. Review PASS, security PASS for source only, QA preflight PASS. QA and Designer BLOCKED on signed build 3. PM acceptance pending. Only the two journals remain uncommitted.

Remaining 19% five-hour and 75% weekly (reset epochs 1798644508 and 1799212853). Owner reports 22% weekly. Defer the large build stage. After quota verification, build ARM64 in Docker, verify the same TEST signer, update emulator-5560 in place and check data retention and both Settings layouts.

## LC-006e Settings credit · 30 December 2026, 13:31 Kyiv

Owner accepted the general LC-006d RC design. Work started on `fix/lc-006e-settings-credit` from clean local dev `b048ac7f2a11aadd9fe50789cb156df01b3bd9a7`. Only the Settings credit placement and TEST build number may change at runtime. Requirements recorded. Implementation, independent checks and ARM64 build 3 upgrade verification pending. Session remaining 21% five-hour and 75% weekly (reset epochs 1798644508 and 1799212853). Owner reports 22% weekly. Conserve both reserves.

## LC-006d local TEST candidate accepted, 30 December 2026, 12:57 Kyiv

PM PASS for owner review only on `fix/lc-006d-mvp`. Runtime `1dbfbcf07f95530286f77b18b097d0afffa9b55c`, scope documentation `7a226d21ce72f36d019ec2d6c29a7cefe61bc301`. All six roles passed the local TEST scope. ARM64 candidate `artifacts/lc006d-vc2/lc006d-release-arm64-v8a-TEST.apk` SHA-256 `DCB4AE67712F7B719129D39680931482D7C1FB3B05E21A2397F3D843E104BD09`. Upgrade, partial recovery and all 11 restored tables verified. See [patch notes](patch-notes.md) and technical log for coverage limits. Private Engineering Note saved outside Git. Remaining 26% five-hour and 76% weekly. Await owner review. No stable release, push or V2.

## LC-006d progress, 30 December 2026, 12:52 Kyiv

Local `fix/lc-006d-mvp` HEAD `1dbfbcf07f95530286f77b18b097d0afffa9b55c`. The historical withdrawal, CSV fix, ARM64 packaging and localization are committed. Security confirmed one remembered answer and one new card after upgrade, without a visible duplicate. TestWeek was created after upgrade. Storage and transfer checks passed 52/52. PM BLOCKED pending QA, remaining visual checks and final security evidence. No dev integration or release approval.

## LC-006d progress, 30 December 2026, 12:48 Kyiv

The TEST-signed ARM64 candidate 1.0.0-rc.1 (2) passed independent signature and manifest checks. The in-place emulator upgrade opened Home in airplane mode with one new card. PM BLOCKED pending full data, UI, regression and security verdicts. See [draft patch notes](patch-notes.md). The earlier all-screen credit instruction is superseded. Only cold startup and Settings show `by Aidenyatko`.

## LC-006d progress, 30 December 2026, 12:43 Kyiv

Branch `fix/lc-006d-mvp` at `97e56c088a193de1a816182c2dca75e4b6dd774e` plus working changes. Remaining 64% five-hour and 82% weekly. Reviewer PASS, clean Docker QA 57/57, mobile 11/11 and lint PASS. The x86_64 TEST baseline has one answered and one pending card. ARM64 diagnostic build succeeded with native library extraction enabled. The post-lint build of 1.0.0-rc.1 (code 2) is retrying after a Gradle lock. PM BLOCKED pending signed upgrade, recovery, Android regression, visual and security evidence.

## LC-006d progress, 30 December 2026, 12:34 Kyiv

Coordinator verified the TEST fingerprint in Docker. Programmer mobile typecheck and 11/11 tests PASS. Security scoped storage checks PASS 11/11. The TEST-signed ARM64 baseline installed but failed twice at launch on the x86_64 emulator (missing libreactnative.so). No uninstall. PM BLOCKED pending compatible runtime, independent Android, review, security and signed artifact evidence. The original baseline APK remains unchanged.

## LC-006d resumed 30 December 2026, 12:29 Kyiv

PM acceptance BLOCKED on `fix/lc-006d-mvp` at `97e56c088a193de1a816182c2dca75e4b6dd774e`. LC-001 through LC-008 retain prior acceptance. The 10:05 TEST identity supersedes previous signer requests. No uninstall or key replacement. Remaining at restart was 100% five-hour and 87% weekly (resets 2026-12-30T15:28:24Z and 2027-01-06T05:20:53Z). Both indexed journals and unfinished edits remain intact.

Finish reminder and schedule localization. Verify Android startup, language selection, session recovery, transfers, upgrades, accessibility and both themes. Require independent role verdicts, full regression, security checks and signed offline ARM64 verification before owner review. V1 only.

## LC-006d signing checkpoint, 30 December 2026, 10:05 Kyiv

Owner explicitly approved creation of a separate durable TEST signer after the former signing identity could not be located. The new PKCS#12 identity is CN=Aidenyatko, alias aidenyatko-app-002, certificate SHA-256 4e0473d5696b2817fc1e3879ce5ab3d66d714245e6afa1c536aea15d57f0c3f5. Key generation/verification ran inside isolated Docker. Primary key and Windows-user-protected password are outside Git under the owner-specific .learningcards-signing directory; a separate restricted local backup was copied and byte-verified. No secret values in Git or logs. DPAPI password recovery verified. Do not use the RePixel key. Previous temporary-signed APK may require a separately approved backup/restore migration. This does not represent APK acceptance or a production signer.

Current Codex run exited; latest observed remaining 19% five-hour, 87% weekly, primary reset at 12:20:53 Kyiv. Resume V1 only at the next permitted reset, using existing documented requirements and this verified identity. Keep the staged journals and other changes intact.


## LC-006d checkpoint, 30 December 2026, 09:42 Kyiv

PM BLOCKED on `fix/lc-006d-mvp` at `97e56c088a193de1a816182c2dca75e4b6dd774e`. LC-001 through LC-008 retain prior acceptance. Preserve staged journals, owner edits and uncommitted CSV and UI work. Remaining 20% over five hours (reset 2026-12-30T10:20:53Z), 88% weekly (reset 2027-01-06T05:20:53Z). Avoid large stages.

QA CSV storage PASS 11/11 offline in Docker. Designer CSV N/A, UI BLOCKED pending Android captures. Programmer wired EN/UK/RU device default and SQLite preference, 1500 ms cold splash with database readiness and startup/Settings credit. After correcting TS2532, Docker mobile typecheck and 11/11 tests passed. Next localize Russian alerts in reminders.ts and Reminders.kt and update programTime summary tests. All independent UI checks, Android picker, full durability and upgrade regression, security and ARM64 RC verification remain pending. Await owner confirmation of the existing signer path.

## LC-006d resumed 30 December 2026, 09:33 Kyiv

09:36 Kyiv. CSV export correction passed 11/11 transfer tests, package typecheck, static review and independent scoped security checks. Localization is underway. Existing signer path requested from owner. Signing remains BLOCKED. Emulator advertises ARM64 support. Last reported quota 35%/90%.

PM acceptance BLOCKED pending fresh evidence. LC-001 through LC-008 retain their prior acceptance. The revised V1 RC remains on `fix/lc-006d-mvp` at `97e56c088a193de1a816182c2dca75e4b6dd774e`, eight commits ahead of local dev. Preserve staged journals and owner documentation. First verify the existing dedicated test signer and backup. Then check EN/UK/RU, cold startup and Settings credit only, tag-free CSV and search, partial sessions, upgrades and data round trips. Require six independent verdicts and a verified offline ARM64 RC before owner review. No V2, push or stable integration.

At preflight 40% remained over five hours (reset 2026-12-30T10:20:53Z) and 91% weekly (reset 2027-01-06T05:20:53Z). Stop at ≤10% over five hours or <20% weekly.

## Current owner-approved documentation preflight, 30 December 2026, 09:29 Kyiv

RePixel RP03 corrected APK was delivered following verified Android QA. The current Learning Cards fix/lc-006d-mvp branch remains based on 97e56c0. The staged development-log and project-status checkpoint plus uncommitted owner documentation must be preserved. This new documentation supersedes the older 02:46 footer/signer guidance; no new tests or code acceptance are claimed. Time/branch and old evidence below are historical. Read updated requirements, MVP visual acceptance and product roadmap before starting the visible CLI. Final V1 requires EN/UK/RU UI, cold splash and Settings credit, stable test signer, tag-free UI/search/export, sample CSV and durable data/partial sessions. V2+ remains deferred. No master/main/push. After independent acceptance, produce verified ARM64 APK for owner review; record actual quota and stop threshold.

## LC-006d acceptance withdrawn, 30 December 2026, 02:46 Kyiv

The 02:43 owner addendum supersedes the 02:44 decision. PM withdraws RC acceptance and dev integration approval. LC-001 through LC-008 remain accepted. Branch fix/lc-006d-mvp at 97e56c088a193de1a816182c2dca75e4b6dd774e records interim evidence only. No dev integration. Preserve concurrent uncommitted owner changes to AGENTS.md, docs/requirements.md and docs/mvp-design-acceptance.md alongside these journal updates.

- Pending UI gate. Programmer adds a shared, understated Made by Aidenyatko footer at the bottom of every MVP screen including the final screen. Designer and QA verify every screen in both themes, compact layouts, scrolling, contrast, accessibility, safe areas and clearance from navigation and controls.
- Pending signing gate. Use existing Docker release tooling with a dedicated durable Learning Cards identity for this and future release APKs. Never reuse the RePixel key. Retain credentials securely outside Git, logs and uploads. Verify signature, package and ARM64 ABI. Record only the public certificate fingerprint and APK hash. The prior temporary-key APK may be incompatible with in-place updates. Back up user data before any uninstall.
- Prior Docker 57/57, lint, isolated x86 QA, visual and local security checks apply only to the interim build. ARM64 runtime remains untested. Require fresh Programmer, Reviewer, QA, Designer and Pentester verdicts before PM acceptance.

Quota checkpoint at 16% remaining over five hours (reset 2026-12-30T04:59:37Z) and 33% weekly (reset 2027-01-05T01:46:58Z). Defer the large signing and all-screen verification phase. Resume on owner instruction or agreed schedule after quota verification. Next, reconcile the owner addendum and plan footer design and secure key custody. V2 remains on hold.

## LC-008 accepted, 29 December 2026

PM accepted 77eeb8a56f693c34c2ee5a87bad2e937f44ea9c5 on feature/lc-008-question-bank-contract. Programmer added four English acceptance examples. Reviewer passed language and accuracy. QA verified CSV answers, retry and resume behavior, history counts and shared FSRS state by inspection. Designer and security checks were inapplicable. No runtime changes or tests.

LC-001 through LC-008 are accepted. Only the two journals remain uncommitted. Commit this checkpoint, verify clean ancestry and fast-forward local dev only. Preserve release/v1.0.0 at 4727c04340e98ebffcb929d43c2f27b384f2dbbd. Remaining quota is 17% over five hours (reset 2026-12-29 23:57:57 UTC) and 47% weekly (reset 2027-01-05 01:46:58 UTC). Defer LC-009 V2 domain implementation until quota is rechecked and sufficient for a large stage.

## LC-008 planning checkpoint, 29 December 2026

LC-001 through LC-007 are accepted. Local dev fast-forwarded to 4727c04340e98ebffcb929d43c2f27b384f2dbbd. Local release/v1.0.0 points to that exact MVP Release Candidate without a tag or publication.

The clean feature/lc-008-question-bank-contract branch started at the same SHA. Only the planning journals have changed at this checkpoint. Next, document and independently review V2 question selection and grading examples in docs/v2-question-bank.md. No runtime or storage changes. Remaining quota is 23% over five hours and 48% weekly.

## LC-006 accepted for local MVP RC preparation, 29 December 2026

PM accepted LC-006 at e855ca60033db76869b2cfc3e2dcfded41b00acb on feature/lc-006-rc-acceptance from dev ef962a525b1def874ee0da544d99fe4d98edee29. LC-001 through LC-007 are accepted. Programmer, Reviewer, QA, Designer and Pentester passed the applicable gates.

Docker passed 52 core and 9 mobile tests, typechecks, lint and Hermes verification before the layout fix. Mobile tests, typecheck and targeted lint passed again after the fix. QA passed RC2 manual regression and RC3 airplane-mode restore, restart and tag interaction. Designer confirmed 48 dp targets in both themes and sizes. No live TalkBack evaluation. Security passed local defensive review and isolated APK checks without managed discovery, online CVE audit, transitive Gradle attestation or production signing review.

Commit the journals, verify a clean tree and ancestry, fast-forward local dev and create release/v1.0.0 at that checkpoint as an MVP Release Candidate. No final release or publication. Proposed next planning task is LC-008, the V2 per-card question bank domain contract. Remaining quota is 26% over five hours and 48% weekly.

## LC-006c accepted, 29 December 2026

PM accepted 08d84208bc8f4f81282dd2a64fa6d52d08fecf35 on feature/lc-006c-english-docs. LC-001 through LC-005, LC-007 and LC-006a–c accepted. Reviewer passed through line 396 and appended logs. QA passed all 15 Markdown files against dev 30409bf after accounting for 20 decimal normalizations and the translated seven-field template. Only 13 documents changed. UI and runtime security N/A. Only this checkpoint remains uncommitted, with no outstanding runtime edits.

Remaining quota is 20% over 5 hours (reset 2026-12-29 18:55:07 UTC) and 60% weekly (reset 2027-01-05 01:46:58 UTC). After committing this checkpoint, verify a clean tree and fast-forward local dev. Recheck quotas before full LC-006 RC acceptance checks.

## LC-006c English documentation, 29 December 2026

PM verified clean dev at 30409bff3ffe58c9c8862809d0d3cc96919b0738 after the LC-006b fast-forward, including accepted code 0eb89fe. Opened feature/lc-006c-english-docs from that baseline. Remaining quota is 65% over five hours and 67% weekly.

Translate technical documentation and comments into English without changing meaning, structure, historical evidence, commands, identifiers, links or examples. Preserve localization, fixtures and executable behavior. Use separate reviewed commits for governance and requirements, core guides, roadmaps, journals and remaining technical comments as applicable. PM owns journal translation. Final RC checks remain pending.

## LC-006b accepted, 29 December 2026

PM accepted 0eb89fe75577fbc949c798a819c4ca7d7dbba2b2 on feature/lc-006b-flashcard-ui after 9/9 Docker study tests, Reviewer approval and independent Security, QA and Designer passes. QA verified the isolated release APK 44ae23f0 offline on emulator-5560. In Proof, Alpha showed its explanation only after reveal and Beta showed none. No V2 controls appeared. Both ratings persisted after force-stop and restart with two studied and one remembered (50%). QA restored display settings.

Designer passed both themes at 1080 × 2400 and 840 × 1764 px, 420 dpi, including compact font scale 1.3 and a centered answer without explanation. TalkBack and full RC regression were outside this check. Remaining quota is 67% over five hours and 67% weekly. Next, commit the journals, verify a clean tree and fast-forward local dev from 348c2a0. Begin the scoped English documentation translation from clean dev before RC acceptance.

## LC-006b Android checks in progress, 29 December 2026

QA installed 44ae23f0 offline, created two cards and edited Alpha. Its four explanation lines stayed hidden until reveal. Recall controls were reachable by scrolling. Designer checked both themes at 840 × 1764 px, 420 dpi. Margins measured 42 px and targets measured 126 px at font scale 1.0 and 136 px at 1.3 after 137 px of scrolling. No persistent clipping. Standard layout and cards without explanations remain pending. Remaining quota is 72% over five hours and 68% weekly.

## LC-006b isolated APK checkpoint, 29 December 2026

The first Gradle run completed 623 tasks. The manifest gate rejected the isolated application ID against the production expectation before copying artifacts. Programmer aligned the package and exact expected ID in the temporary build workspace only. No repository build changes. The repeat completed 623 tasks in 4m35s. Both APKs passed manifest, signature and bundled JavaScript gates. QA and Security received the artifacts. Security passed both APKs independently. QA and visual acceptance remain pending. Remaining quota is 77% over five hours and 69% weekly.

## LC-006b implementation checkpoint, 29 December 2026

Programmer added the nullable explanation to study retrieval, stale checks and the revealed answer. The regression first failed on undefined versus null. An isolated Docker run with networking disabled and read-only source and test mounts passed 9/9 study tests including stale edits and resume. Programmer used learningcards-mobile because the older check image lacked ts-fsrs even after offline reinstall.

Reviewer passed with no findings. Pentester passed the source review of reveal-only native text, profile isolation and transactional stale checks. The negative case covered a change from null to literal markup, rejection without history writes and a successful retry. APK verification remains pending. The coordinator inspected staged content and checks and committed 0eb89fe75577fbc949c798a819c4ca7d7dbba2b2 on feature/lc-006b-flashcard-ui. The isolated build, QA and visual acceptance remain pending. No integration into dev. Remaining quota is 82% over five hours and 70% weekly.

## LC-006b scope update, 29 December 2026

Programmer verified flashcard-only creation, editing and review, then identified a missing optional explanation in the study query and Study.tsx. The coordinator approved adding plain text only after reveal, protecting against stale edits and adding targeted regression tests. Designer agreed to secondary text below the answer with wrapping, scrolling and accessible recall controls. Visual acceptance is BLOCKED pending real screenshots in both themes, including compact and enlarged text layouts and cards without explanations.

QA found an older .lc007 build on emulator-5560 in airplane mode at 840 × 1764 px, 420 dpi, font scale 1.3. QA requested an isolated .lc006b build from Programmer. Remaining quota is 90% over five hours and 71% weekly. Implementation and independent checks are pending.

## LC-006b flashcard UI scope, 29 December 2026

PM verified a clean local dev at 348c2a0f3ecb4af303aaf7b4592bfbb2b355c5cb including 2bb70b7 and the LC-006a checkpoint commit. No remote-tracking refs were present. Created feature/lc-006b-flashcard-ui at that SHA. LC-001 through LC-005, LC-007 and LC-006a remain accepted. Starting quota remaining was 99% over five hours and 72% weekly.

Verify that Android creation, editing and review offer only plain-text flashcards with reveal and recall controls. Close any exposed V2 path with minimal changes. Preserve stored cards, schedules and history. One local profile has access to its own SQLite data. Treat entered and restored text as untrusted at the UI boundary. No schema changes, network access or new V2 work.

## LC-006a integration checkpoint, 2026-12-29 09:39 Kyiv

Clean local dev fast-forward verified from b1c9111 to 2bb70b7518cb9eacc8ff8c484cc8471f00927020. The checkpoint branch feature/lc-006a-flashcard-csv shares this HEAD. LC-001 through LC-005, LC-007 and LC-006a remain accepted with prior checks intact. No outstanding code changes. Only this journal update awaits integration. Remaining quota 17% for five hours and 73% for the week. Resets remain 29 December 2026 at 11:48:06 UTC and 5 January 2027 at 01:46:58 UTC. Recheck limits before LC-006 MVP UI scope verification, English documentation and RC gates.

## LC-006a checkpoint, 2026-12-29 09:37 Kyiv

PM accepted flashcard-only CSV feedback and regression coverage at HEAD 8529f93561605cb6bcd5a2130f7dbd4b21ebf7f6 on feature/lc-006a-flashcard-csv. LC-001 through LC-005 and LC-007 remain accepted. The existing import guard already blocked unsupported types. Designer N/A for layout. Programmer passed 10/10 Docker tests, Reviewer approved, QA passed 3/3 and Security passed 1/1. No Android CSV run in this step. Only the journals remain uncommitted. After their commit, verify a clean tree and fast-forward local dev from b1c91118179ba655cbc12a0fed40e092de9f8b2f.

Quota remaining 20% for five hours and 74% for the week. Resets are 29 December 2026 at 11:48:06 UTC and 5 January 2027 at 01:46:58 UTC respectively. Recheck before further work. Next LC-006 steps are to verify V2 controls are hidden in MVP, translate technical documentation into English and complete the full offline APK, security and visual RC gates.

## LC-006a opened, 2026-12-29 09:29 Kyiv

LC-007 integrated locally by fast-forward from 9518db5 to b1c91118179ba655cbc12a0fed40e092de9f8b2f. Verified clean feature/lc-006a-flashcard-csv at the same dev HEAD and merge base. No remote-tracking refs listed. Scope is offline flashcard-only CSV import. Preserve existing cards, history, schema and backups. No V2 implementation. Remaining quota 32% for five hours and 75% for the week.

## LC-007 accepted, 2026-12-29 09:27 Kyiv

PM accepted implementation 2f3f8a47942cab92819f33cf0080767ced19f36b on feature/lc-007-programs. Programmer checks, Reviewer, QA, Designer and Security passed the scoped gates. Final offline APK confirmed alarm recovery, background expiry and repeated notification taps. LC-001 through LC-005 and LC-007 accepted. Next, verify a clean tree and fast-forward local dev from 9518db501e3e5a855276252f92fd7510c6054fe9 through this journal commit before starting LC-006. No RC yet. Remaining quota 35% for five hours and 76% for the week.

## LC-007 visual approval, 2026-12-29 09:20 Kyiv

Owner decisions committed separately after review in f0ec520bd8583870099c0a47130dd54242fc5bf1. Designer APPROVED compact Android in both themes. QA passed permission handling, delivery, notification opening, rescheduling and timer expiry. Requested specific evidence for repeated taps, alarm recovery and background behavior before acceptance. Normal width and TalkBack remain for RC. Quota remaining 44% for five hours and 77% for the week.

## LC-007 switch retest, 2026-12-29 09:15 Kyiv

Programmer implemented a 48 dp accessible row and passed 4/4 tests. Reviewer approved. Security PASS on the third APK (SHA-256 prefix a1c38fe96417), identical manifest and unchanged permission and save behavior. QA confirmed notification delivery, tap and rescheduling. Timer investigation and Designer switch retest remain open. Remaining quota is 53% for five hours and 79% for the week.

## LC-007 touch target review, 2026-12-29 09:08 Kyiv

Storage guard committed as 61f49fb4782abc17eb58884f1c61ae57afbf987c. Designer confirmed P3 resolved in dark mode. CHANGES_REQUESTED for P2 reminder switch measuring 46.5 × 27 dp against a 48 × 48 dp minimum. Programmer assigned. Third APK, QA measurements and independent Designer retest pending. Remaining quota is 63% for five hours and 80% for the week.

## LC-007 security retest, 2026-12-29 09:04 Kyiv

SEC-1 PASS after independent offline Docker testing against real SQLite (3/3) and local manual review. No hosted scan ran. APK manifest PASS. QA verified permission denial, grant and a single alarm on the earlier APK. Updated Android runtime checks and Designer acceptance remain pending. Remaining quota is 71% for five hours and 81% for the week.

## LC-007 follow-up, 2026-12-29 09:00 Kyiv

Programmer fixed the P3 editor viewport and SEC-1. The new regression failed first, then all 9 transfer tests passed in isolated Docker. Reviewer APPROVED both fixes. Independent security retest, offline QA and visual acceptance remain pending. QA is building artifacts/mobile/lc007-inset-release.apk. Quota remaining 78% for five hours and 83% for the week.

### LC-007 update, 2026-12-29 08:54 Kyiv

Security FAIL, LC-007-SEC-1 (medium). Backup replacement can reuse prior reminder consent after a transient storage failure. Designer BLOCKED on fresh screenshots after the P3 inset fix. Programmer assigned both corrections. Independent security retest and Android QA are required. Docker mobile build, typecheck and focused program tests (4/4) passed before these fixes. Gradle offline lacked NDK 27.1. QA is retrying with dependency downloads. Quota remaining 86% for five hours and 84% for the week. Preserve the owner's AGENTS.md changes.

## LC-007 resumed on 29 December 2026 at 08:49 Kyiv

Branch feature/lc-007-programs at e99be0ce84120981946082fa29eba6419c12dacf includes dev 9518db501e3e5a855276252f92fd7510c6054fe9 as its merge base. No remote-tracking branches were listed. LC-001 through LC-005 are accepted. LC-007 remains open with uncommitted reminders, tests and journals. Preserve existing AGENTS.md and .dockerignore edits separately pending review. LC-006 follows acceptance. Remaining quota at restart was 99% for five hours and 86% for the week, resetting at 11:48:06 UTC on 29 December and 01:46:58 UTC on 5 January respectively.

Finish offline reminders for the current local profile. Both P2 fixes passed static review. Pending gates include independent security review, focused Docker tests and an APK build, offline Android checks of alarm recovery, repeated taps and timer lifecycle, and Designer approval of both themes including the editor gesture inset (P3).

## LC-007 checkpoint

29.12.2026 04:24 Kyiv. Overnight run №1. Branch feature/lc-007-programs, HEAD e99be0ce84120981946082fa29eba6419c12dacf. LC-001–005 accepted, last integration into dev at 9518db501e3e5a855276252f92fd7510c6054fe9. LC-007 not accepted, reminder changes and journals uncommitted. LC-006 has yet to start. Windows reset on 29.12.2026 06:46:56 UTC and 05.01.2027 01:46:56 UTC respectively.

QA confirmed a 2/2 session and 50% statistics in both themes on the previous APK. Designer BLOCKED pending new screenshots. P3 — the gesture indicator overlaps the time label in lc007-editor.png.

04:27 Kyiv. Final checkpoint for run №1. Remaining quota was 12% over 5 hours and 86% weekly. HEAD and reset times unchanged. Programmer fixed both P2 issues in the working tree, covering rescheduling all alarms and lessonTap on a repeated tap. Reviewer APPROVED both changes by static review. Only git diff --check ran after the fixes and passed. Next, Pentester checks the changes and QA repeats Docker tests, Kotlin and APK builds. Emulator and Designer checks follow, including the bottom padding P3. LC-007 not accepted.

### Earlier stages

**29.12.2026 04:22 Kyiv. LC-007, feature/lc-007-programs.** UI with P2 fix in e99be0ce84120981946082fa29eba6419c12dacf. QA confirmed 11/11 in Docker. The pre-fix APK checks covered the offline manifest, empty statistics in both themes and CSV. Reminders in progress. Next, verify reminders and P2 on the updated APK. Remaining quota was 28% over 5 hours and 89% weekly.

**29.12.2026 04:17 Kyiv. LC-007.** Timer expiry P2 fixed. Programmer 11/11 and tsc PASS, Reviewer APPROVED, Pentester 4/4 PASS. Gradle is still building the pre-fix version. Next, build the updated APK and verify messages on Android. Remaining quota was 35% over 5 hours and 90% weekly.

**29.12.2026 04:14 Kyiv. LC-007, programs UI.** Reviewer requested a P2 fix. On timer expiry the screen may incorrectly confirm that an answer was saved. Next, correct the message, add a test and repeat review. Programmer passed 7/7 and typecheck, Pentester PASS 2/2. QA is preparing the APK. Remaining quota was 46% over 5 hours and 92% weekly.

**29.12.2026 04:10 Kyiv. LC-007, feature/lc-007-programs.** Statistics committed in f70420fc5a98eebb014f34dacd91f7d26d7d0d43. QA and Pentester independently passed one targeted test each, Reviewer APPROVED. P3 — possible test instability at date rollover. Programs UI started. Android QA and Designer await a shared APK. LC-007 not yet accepted. Remaining quota was 54% over 5 hours and 93% weekly.

**29.12.2026 04:08 Kyiv. LC-007, statistics.** Programmer confirmed typecheck and 7/7 study tests in Docker. The offline mobile checked build stopped at npm ci without a dependency cache. The saved image passed bundle-migrations, tsc and 5/5 mobile tests. Next, independent checks and Android in both themes. Remaining quota was 64% over 5 hours and 94% weekly.

29.12.2026 04:04 Kyiv. LC-007, feature/lc-007-programs. The coordinator committed program sessions in 839292c904fd20b29d4e67ac36a98addb1b02ce3. Next, SQLite queries and the statistics screen per LC-007 requirements. Check studied cards and cards due for review, correct answers, difficult topics, the activity calendar by local date and the empty state. Acceptance requires Android screenshots in both themes. Remaining quota was 67% over 5 hours and 95% weekly.

**29.12.2026 04:04 Kyiv. LC-007, program sessions.** Working changes from f8c835f include migration 006, priorities, a pause-aware timer, weekly progress and backup v3 with v1/v2 reading. Programmer and QA independently passed 19/19, Reviewer APPROVED, Pentester PASS 11/11. Next, commit this stage. Explicitly offer to resume an existing session in the UI and address the category deletion P3. Android pending. Remaining quota was 69% over 5 hours and 95% weekly.

**29.12.2026 03:59 Kyiv. LC-007, feature/lc-007-programs.** Storage committed in f8c835f2e0b05e699eb428c96a818329bfdc8afd. Pentester PASS for storage, 4/4 in offline Docker. Programmer is starting program session logic. Category deletion hint P3 and Android checks remain open. LC-007 not yet accepted. Remaining quota was 75% over 5 hours and 96% weekly.

**29.12.2026 03:58 Kyiv. LC-007, storage.** Migration 005, program management and backup v2 with v1 reading. Programmer confirmed typecheck, QA independently confirmed 13/13 in offline Docker, Reviewer APPROVED. Category deletion hint P3 open. Next, Pentester check and hint fix before UI acceptance. Emulator 5560 in airplane mode, new APK untested. Remaining quota was 80% over 5 hours and 97% weekly.

**29.12.2026 03:50 Kyiv. LC-005 accepted and integrated locally via fast-forward.** Code 777b049, separate V2 document 4bb6440, journals 8e0e976, rules 9518db5. Branch `feature/lc-007-programs` created from clean `dev` at `9518db501e3e5a855276252f92fd7510c6054fe9`. The coordinator reported 95% remaining over 5 hours and 99% weekly.

LC-007 in planning. Next, threat model and design agreement, followed by program storage and session launch, statistics and local reminders. Acceptance pending. LC-006 remains the final MVP check. Leave main and remotes unchanged.

### Run start

**29.12.2026 03:47 Kyiv. Overnight run №1.** Verified accepted LC-005 on `feature/lc-005-transfer` (`777b0492037c7d910c03cc22b59ba1c1f6ad0391`) and base `dev` (`17117ef`). The owner authorized local fast-forward integration of accepted tasks into dev. Next, separate commits for the V2 document, journals and rules, then integration and LC-007 from updated dev. The coordinator reported 100% remaining over 5 hours and 100% weekly at startup.

### Previous stop

**28.12.2026 23:13 Kyiv. LC-005 accepted at 777b0492037c7d910c03cc22b59ba1c1f6ad0391.** Offline Android QA and Designer PASS. FSRS history and active session restoration tested only in Docker. No separate dark-theme CSV success screenshot. Cancel and confirm have equal emphasis. Stopped on feature/lc-005-transfer without integration or publication. Stopped at 10% remaining over 5 hours, last weekly estimate 46%, first window resets 29.12 at 01:14 UTC. Journals uncommitted. Next, check quotas, commit journals and verify dev base before separately authorized integration.

### LC-004 accepted and integrated

Code 33de27cd609488179c795f466389ec23e3db9c19 on feature/lc-004-study from dev cc6a869. Reviewer, QA, Designer and Pentester passed their checks.

- Local FSRS sessions save history, state and progress in one transaction. Rollback and resubmission tested in Docker. Write failure was not simulated on Android.
- Android airplane mode checks covered both themes, double taps, recovery after a stop, review and practice. At 320 dp width and font scale 1.3, long answers scroll down to the buttons.
- One P3 remains. An old error message may persist on Home after a successful automatic refresh.


## Earlier stages archive

## Completed work
- Agreed on a fully offline Android MVP, SQLite, React Native/TypeScript and on-device FSRS.
- Added study programs, scalable nesting, export/backups, screen structure and acceptance criteria.
- Documented two future repositories, one for the shared client core and one for online FastAPI/PostgreSQL microservices.
- Defined six independent roles (Pentester added), a technical log, a short checkpoint and the PM security gate.

- Documented the staged Git process with atomic commits, Conventional Commits, feature branches and checks at every stage.

- Set the Codex CLI autonomous development boundary with an early checkpoint and a stop at 10% remaining.

- Code Reviewer approved four npm workspaces scaffold files (7f8b048) after static review. Programmer confirmed installation and storage discovery in offline Docker. QA PASS for 7f8b048 using npm ci and npm ls in an isolated container.

- Docker Compose aa405a7 received APPROVED and QA PASS. One test out of one passed, network disabled, node_modules isolated. Node only.

- Migration 001 for SQLite profiles and the category tree (4192a65). Code Reviewer APPROVED. QA PASS 4/4 in the container. Check whitespace-only names at the domain level for LC-003.

- Migration 002 for cards and tags (13bae8c). Code Reviewer APPROVED. Programmer 8/8 in Docker. QA PASS 8/8, including three migration 002 tests.

- Migration 003 for review_states and review_history (2d0b8ea). After fixing history restoration on format changes, Code Reviewer APPROVED, QA PASS 13/13 in Docker. UI N/A. Accepted 2d0b8ea.

- Accepted 9c9bbf3. Code Reviewer APPROVED and QA PASS for fsrs-smoke in Docker. At a fixed time in offline Node, Again yielded +60 s and Good +600 s. Hermes bytecode generated without execution.

- Diagnostic APK 6011b81 confirmed ts-fsrs 6.0.1 execution in Hermes in airplane mode. Again +60 s and Good +600 s matched Node.
- Run migrations 001–003 on SQLite open (fc32723). Code Reviewer APPROVED, QA PASS 18/18 and typecheck in Docker.
- Commit ec68bc7 connects file-backed expo-sqlite in apps/mobile. Code Reviewer APPROVED. Building both APKs took 2 min 38 s. Signatures verified, allowBackup=false, INTERNET absent, debugging only in QA.
- QA PASS on emulator-5560 in airplane mode. Release showed readiness. In QA, the database file hash matched after two launches. Substituting the file caused an error. After restoring the file, «Повторить» worked in the same process and the hash matched. Designer PASS for ready and error screens.

- Commit 0f5b668 added Docker lint and the command in README. Code Reviewer APPROVED, QA PASS, Designer N/A. Checked 11 files, seven informational suggestions, no errors or warnings.

- QA PASS in a clean clone of 0f5b668 without host npm. Passed typecheck, check 18/18 and lint. Produced release and QA APKs without reinstalling, clean Git tree in the clone. CI setup remains a separate task.

- Commit 7158b15 (LC-002) — the owner approved the [minimalist UI and four tabs](ui-design.md). Repeat review APPROVED. Docker passed typecheck, 3/3 tests, lint on 19 files and both APK builds. Android QA PASS in airplane mode for navigation, theme persistence after force-stop, a 320 dp screen at font scale 1.3 and retrying database opening. Designer PASS based on five screenshots. Polish and branding deferred.

- Latest accepted code 7d5e953 validates topic names and paths, including Unicode whitespace, empty names, NUL, the > separator and 10 000 levels. Reviewer APPROVED, Designer N/A. QA PASS in Docker — typecheck, 22/22, lint on 21 files with seven suggestions and mobile checked 3/3. No LC-003 APK built. AVD closed.

## Checkpoint
- On 28.12 at 02:24 Kyiv time the owner resumed work. At 03:03, 14% remained with reset at 07:18:06. Starting point ad1f5d5.
- Branch feat/lc-003-categories from e3f5f23. AGENTS.md, docs/architecture.md, docs/requirements.md, docs/docker-development.md and docs/v2-question-bank.md remain uncommitted.
- FSRS transaction not yet implemented. Review history persistence after Android restart unverified.

## Next steps
1. Check quota on the owner's instruction. LC-003 — local profile, SQLite topic creation and viewing. Before the first import, add packages/categories/package.json to the deps stage of apps/mobile/Dockerfile.
2. LC-003 — categories and cards. LC-004 — write history and update the due date in one transaction. Verify retry with a stable ID without double counting, rollback between writes, restart and rating comparison at a fixed time.
3. LC-005 — CSV and backups. LC-007 — programs, reminders and statistics. LC-006 — full regression and offline APK build.

After MVP — V2 question bank (local document docs/v2-question-bank.md). Migrations 002/003 and CSV v1 remain unchanged. Each profile and card pair retains one state, and each attempt has a separate stable identifier. In V2, the selected question persists until the attempt ends, including across restart and retry.

Details in [development-log.md](development-log.md), architecture in [architecture.md](architecture.md).

V3 (future plan only) — [v3-ai-learning.md](v3-ai-learning.md), optional AI features, local Ollama/mock and provider independence. MVP and V2 unchanged.

## Resumed 28.12.2026 10:53 (Kyiv)

LC-003 in progress on feat/lc-003-categories. HEAD d6aa52e, accepted 7d5e953. Initial remaining quota was 100% over five hours and 86% weekly. First, connect categories in Docker deps and checked before import. Independent checks pending. Then local profile and SQLite topics. Locally modified documents stay outside the code commit.

28.12.2026 10:56 (Kyiv) — LC-003 Docker. Programmer reported tsc and 4/4 checked tests passed. Reviewer APPROVED, Designer N/A, Pentester PASS on static review. Image export and QA pending. Remaining 94% / 85%.
28.12.2026 10:56 (Kyiv) — checked build complete, QA PASS including offline path parsing. Next, atomic local Docker commit.

28.12.2026 10:57 (Kyiv) — accepted LC-003 Docker 3687f79, remaining 91% / 84%. Next, LC-003 storage with one local profile, topic tree creation and reading, SQLite duplicate and isolation tests. UI follows storage acceptance as a separate step.

28.12.2026 11:01 (Kyiv) — LC-003 storage in progress. Programmer reported typecheck and 4/4 PASS in offline Docker. Designer N/A, Reviewer APPROVED and Pentester PASS on code. QA pending. Last accepted code 3687f79. Remaining 89% / 84%.

28.12.2026 11:02 (Kyiv) — accepted LC-003 storage ebe4a8d. QA PASS in Docker, including reopening the SQLite file. Node warning about categories package type persists. Remaining 84% / 83%. Next, Library with topic creation and viewing, APK checks in airplane mode and after restart. Android untested so far.

28.12.2026 11:07 (Kyiv) — LC-003 UI. Docker checked 5/5 PASS, Reviewer APPROVED and Pentester PASS on code. APK building. Emulator 5560 ready in airplane mode with Wi-Fi disabled. QA and Designer pending. Last accepted code ebe4a8d. Remaining 82% / 83%.

28.12.2026 11:18 (Kyiv) — accepted 9e9d20f. Library passed release APK checks in airplane mode after restart, Designer approved both palettes at 1080×2400. Remaining 68% / 81%. Next, LC-003 creation and reading of flashcard and multiple_choice in SQLite for one node in the current profile. Local documents including V4 stay outside code commits.

28.12.2026 11:21 (Kyiv) — LC-003 cards storage. Docker typecheck and 10/10 tests passed, mobile checked passed after fixing TypeScript configuration. Designer N/A, Reviewer APPROVED and Pentester PASS on code. QA pending. Last accepted code 9e9d20f. Remaining 63% / 80%.

28.12.2026 11:22 (Kyiv) — accepted 5a749ea. QA confirmed both card types persisted after reopening SQLite, topic isolation and rejection of invalid options. Remaining 59% / 79%. Next LC-003 step, create and view both types in Library and check Android in airplane mode.

28.12.2026 11:26 (Kyiv) — LC-003 cards UI. Docker checked 5/5, Reviewer APPROVED, Pentester PASS on code. QA and Designer pending. Accepted 5a749ea. Remaining 55% / 79%. After acceptance, outstanding work includes editing, deleting and moving topics and cards while protecting the tree and history, search, filtering, tags, local Markdown and syntax highlighting. docs/v2-visual-polish.md saved separately.

28.12.2026 11:37 (Kyiv) — LC-003 cards UI not accepted. Designer requested consistent spacing and 12 dp radii. Focus fix passed Docker, APK recheck required. Compare all changed screens against the approved mock in both themes, including compact screen and large font. Last accepted code 5a749ea. Remaining 42% / 77%.

28.12.2026 11:41 (Kyiv) — LC-003 cards UI. Fixed focus, spacing, radii and responsive switch layout. Reviewer APPROVED, repeat Pentester PASS on code. Designer provisionally confirmed changes. Final APK queued. Acceptance awaits QA retest and comparison of new screenshots against the mock. Last accepted code 5a749ea. Remaining 34% / 76%.

28.12.2026 11:59 (Kyiv) — LC-003 cards UI paused. Remaining quota 14% over five hours and 72% weekly, resets 28.12 at 15:39:49 and 04.01 at 02:18:06 respectively. Last accepted HEAD 5a749ea. Nothing staged, five files in progress —  M apps/mobile/app/library.tsx,  M apps/mobile/src/ui.tsx,  M packages/storage/src/cards.ts,  M tests/library.test.cjs, ?? apps/mobile/src/NodeCards.tsx. AVD 5560 running.
QA confirmed focus fix, viewing, double submission and cold restart. Both themes checked. QA CHANGES_REQUESTED, Designer FAIL medium. At 320 dp and font scale 1.3 the keyboard obscures Сохранить and Отмена even at the scroll limit (gate-small-flashbottom.png and gate-small-flashdismiss.png). Programmer's ui.tsx change is unaccepted and previous verdicts do not cover it.
The owner's 11:49 decision limited MVP to plain-text flashcard with «Помню» / «Не помню». Separate V2 checks stopped. Preserve schema and data, hide answer choices and exclude multiple_choice import before release. After authorization and quota verification, check the ui.tsx fix, rebuild release APK in Docker and submit it to QA and Designer for flashcard retesting with keyboard open at 320 dp and 1.3 in both themes.

28.12.2026 16:02 (Kyiv) — LC-003 resumed. Coordinator reported 99% remaining over 5 hours and 72% weekly. feat/lc-003-categories and dev at accepted 5a749ea. Unfinished changes preserved. QA CHANGES_REQUESTED and Designer FAIL remain open pending independent retest. First check ui.tsx, build release APK in Docker and verify plain-text card creation from Library on Android in airplane mode at 320 dp and font scale 1.3. Сохранить and Отмена must be accessible with keyboard open in both themes. Saving creates one record and cancelling creates none. Fresh Reviewer and Pentester verdicts required.

28.12.2026 16:26 (Kyiv) — LC-003. Base 5a749ea. Coordinator reported 75% / 68% remaining. Docker release of the plain-text form 87729AAD, TypeScript PASS, mobile 5/5. The same source was built with ID com.learningcards.mobile.lc003 (DC2CD439) for testing alongside the installed app. Reviewer PASS, manual Pentester check PASS. Acceptance pending independent QA and Designer checks at 320 dp and 1.3 with keyboard in both themes.

28.12.2026 16:29 (Kyiv) — LC-003. PM accepts text card creation and viewing, HEAD fa26bda969f12fd801ddacac2155f1d500b39359 after 5a749ea. Reviewer, manual Pentester check, QA and Designer PASS. Android tested only on build DC2CD439 with ID suffix due to signature mismatch. Remaining 67% / 67%. Work continues on feat/lc-003-categories with SQLite CRUD, moves, tags, search and filters next. No integration into dev yet.

28.12.2026 16:34 (Kyiv) — LC-003. PM accepts SQLite layer 8abc5285fca4b6189da0ae65bac351db9cae59c9. Reviewer, QA and Pentester PASS, Designer N/A. Remaining 56% / 65%. Next, Library UI for category and card management, moves, tags, search and filters. UI acceptance and integration into dev pending.

28.12.2026 16:45 (Kyiv) — LC-003 Library management UI. Base 8abc528. Docker TypeScript and mobile 5/5 PASS, APK A5EDA83D with .lc003 suffix. Reviewer and Pentester PASS on code. QA and Designer pending. Remaining 45% / 63%. Integration into dev blocked pending acceptance and a clean working tree due to pre-existing unrelated changes.

28.12.2026 16:57 (Kyiv) — LC-003 accepted by PM on feat/lc-003-categories, 65b57dca81b1d568d0529080e201ec72cdf8e609. Reviewer, QA, Designer and local Pentester check PASS. Android verified on APK with .lc003 suffix, system dialogs visually reviewed only in light theme. Remaining 23% / 60%. Paused pending resolution of earlier unrelated changes. dev remains at 5a749ea, dev...HEAD 0/3. After confirming a clean tree, recheck history, integrate locally into dev by fast-forward only, then start LC-004 (atomic FSRS writes) from updated dev.

28.12.2026 17:11 (Kyiv) — Owner explicitly authorized completing LC-003 and integrating it locally into dev. Do not start LC-004 until the next instruction. Remaining documentation changes and UI reference checked, cards.ts matches the accepted Git blob. Commit documents separately. dev is an ancestor of the accepted feature, fast-forward integration only. Next session, LC-004 from current dev with atomic review history/state writes and crash recovery. Leave Main and remote branches unchanged.

### LC-007 — update 29.12.2026 03:52 Kyiv

Threat model and Designer recommendations received. Programmer started program storage, QA is preparing the environment. Next, verify storage and backup compatibility. Acceptance open. Remaining quota was 92% over 5 hours and 99% weekly.
