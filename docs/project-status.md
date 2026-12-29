# Learning Cards — состояние проекта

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

## Контрольная точка LC-007

29.12.2026 04:24 Киев. Ночной запуск №1. Ветка feature/lc-007-programs, HEAD e99be0ce84120981946082fa29eba6419c12dacf. LC-001–005 приняты, последняя интеграция в dev 9518db501e3e5a855276252f92fd7510c6054fe9. LC-007 не принята, изменения напоминаний и журналы не закоммичены. LC-006 ещё не начата. Сброс окон 29.12.2026 06:46:56 UTC и 05.01.2027 01:46:56 UTC соответственно.

QA на предыдущем APK подтвердил занятие 2/2 и статистику 50% в обеих темах. Designer BLOCKED до новых снимков. P3 — индикатор жеста перекрывает подпись времени в lc007-editor.png.

04:27 Киев. Итоговая точка запуска №1. Остатки 12% за 5 ч и 86% за неделю. HEAD и сроки сброса без изменений. Programmer исправил оба P2 в рабочем дереве — повторная постановка всех будильников и lessonTap при повторном нажатии. Reviewer APPROVED по статическому ревью обеих правок. После правок выполнен только git diff --check без ошибок. Далее Pentester проверяет изменения, QA повторяет тесты Docker, сборку Kotlin и APK. Затем эмулятор и Designer, включая P3 с нижним отступом. LC-007 не принята.

### Предыдущие этапы

**29.12.2026 04:22 Киев. LC-007, feature/lc-007-programs.** Интерфейс с исправлением P2 в e99be0ce84120981946082fa29eba6419c12dacf. QA подтвердил 11/11 в Docker. На APK до исправления проверены офлайн-манифест, пустая статистика в обеих темах и CSV. Идёт реализация напоминаний. Далее проверить их и P2 на обновлённом APK. Остатки 28% за 5 ч и 89% за неделю.

**29.12.2026 04:17 Киев. LC-007.** P2 по истечению таймера исправлена. Programmer 11/11 и tsc PASS, Reviewer APPROVED, Pentester 4/4 PASS. Gradle ещё собирает версию до исправления. Далее собрать обновлённый APK и проверить сообщения на Android. Остатки 35% за 5 ч и 90% за неделю.

**29.12.2026 04:14 Киев. LC-007, интерфейс программ.** Reviewer запросил исправление P2. При истечении таймера экран может ошибочно подтвердить сохранение ответа. Далее исправить сообщение, добавить тест и повторить ревью. Programmer получил 7/7 и прошёл typecheck, Pentester PASS 2/2. QA готовит APK. Остатки 46% за 5 ч и 92% за неделю.

**29.12.2026 04:10 Киев. LC-007, feature/lc-007-programs.** Статистика зафиксирована в f70420fc5a98eebb014f34dacd91f7d26d7d0d43. QA и Pentester независимо прошли по одному целевому тесту, Reviewer APPROVED. P3 — возможная нестабильность теста при смене даты. Начат интерфейс программ. Android QA и Designer ожидают общий APK. LC-007 ещё не принята. Остатки 54% за 5 ч и 93% за неделю.

**29.12.2026 04:08 Киев. LC-007, статистика.** Programmer подтвердил typecheck и 7/7 study в Docker. Офлайн-сборка mobile checked остановилась на npm ci без кэша зависимостей. В сохранённом образе прошли bundle-migrations, tsc и 5/5 мобильных тестов. Далее независимые проверки и Android в обеих темах. Остатки 64% за 5 ч и 94% за неделю.

29.12.2026 04:04 Киев. LC-007, feature/lc-007-programs. Координатор зафиксировал занятия по программам в 839292c904fd20b29d4e67ac36a98addb1b02ce3. Следующий шаг — выборки SQLite и экран статистики по требованиям LC-007. Проверить изученные и ожидающие повторения карточки, правильные ответы, сложные темы, календарь активности по местным датам и пустое состояние. Для приёмки нужны снимки Android в обеих темах. Остатки 67% за 5 ч и 95% за неделю.

**29.12.2026 04:04 Киев. LC-007, занятия по программам.** Рабочие изменения от f8c835f включают миграцию 006, приоритеты, таймер с учётом паузы, недельный прогресс и backup v3 с чтением v1/v2. Programmer и QA независимо прошли 19/19, Reviewer APPROVED, Pentester PASS 11/11. Далее зафиксировать этап. В UI явно предложить продолжение имеющегося занятия и учесть P3 удаления категории. Android ожидается. Остатки 69% за 5 ч и 95% за неделю.

**29.12.2026 03:59 Киев. LC-007, feature/lc-007-programs.** Хранение зафиксировано в f8c835f2e0b05e699eb428c96a818329bfdc8afd. Pentester PASS по хранению, 4/4 в Docker без сети. Programmer начинает логику занятий по программам. Открыты P3 по подсказке удаления категории и проверки Android. LC-007 ещё не принята. Остатки 75% за 5 ч и 96% за неделю.

**29.12.2026 03:58 Киев. LC-007, хранение.** Миграция 005, управление программами и backup v2 с чтением v1. Programmer подтвердил typecheck, QA независимо подтвердил 13/13 в Docker без сети, Reviewer APPROVED. Открыта P3 по подсказке удаления категории. Далее проверка Pentester и исправление подсказки до приёмки UI. Эмулятор 5560 в авиарежиме, новый APK ещё не проверен. Остатки 80% за 5 ч и 97% за неделю.

**29.12.2026 03:50 Киев. LC-005 принята и интегрирована локально через fast-forward.** Код 777b049, отдельный документ V2 4bb6440, журналы 8e0e976, правила 9518db5. Ветка `feature/lc-007-programs` создана от чистой `dev` на `9518db501e3e5a855276252f92fd7510c6054fe9`. Осталось 95% за 5 ч и 99% за неделю по данным координатора.

LC-007 на этапе планирования. Следующий шаг — модель угроз и согласование дизайна, затем хранение программ и запуск занятий, статистика, локальные напоминания. Приёмка ожидается. LC-006 остаётся финальной проверкой MVP. Без изменения main и remotes.

### Начало запуска

**29.12.2026 03:47 Киев. Ночной запуск №1.** Проверены принятая LC-005 на `feature/lc-005-transfer` (`777b0492037c7d910c03cc22b59ba1c1f6ad0391`) и база `dev` (`17117ef`). Владелец разрешил локальную интеграцию принятых задач в dev через fast-forward. Впереди отдельная фиксация документа V2, журналов и правил, затем интеграция и LC-007 от обновлённой dev. На старте по данным координатора оставалось 100% за 5 ч и 100% за неделю.

### Предыдущая остановка

**28.12.2026 23:13 Киев. LC-005 принята на 777b0492037c7d910c03cc22b59ba1c1f6ad0391.** QA Android офлайн и Designer PASS. Восстановление истории FSRS и активной сессии проверено только в Docker. Нет отдельного снимка успеха CSV в тёмной теме. Отмена и подтверждение одинаково акцентированы. Остановка на feature/lc-005-transfer без интеграции и публикации. Стоп при остатке 10% за 5 ч, последняя недельная оценка 46%, сброс первого окна 29.12 в 01:14 UTC. Журналы не закоммичены. Далее проверить лимиты, зафиксировать журналы и сверить базу dev перед отдельно разрешённой интеграцией.

### LC-004 принята и интегрирована

Код 33de27cd609488179c795f466389ec23e3db9c19 на feature/lc-004-study от dev cc6a869. Reviewer, QA, Designer и Pentester прошли свои проверки.

- Локальные сессии FSRS сохраняют историю, состояние и прогресс одной транзакцией. Откат и повторную отправку проверили в Docker. На Android сбой записи не имитировали.
- В авиарежиме на Android проверили обе темы, двойное нажатие, восстановление после остановки, повторение и тренировку. На экране шириной 320 dp со шрифтом 1,3 длинный ответ прокручивается до кнопок.
- Осталось замечание P3. На главной после успешного автообновления может сохраниться старое сообщение об ошибке.


## Архив предыдущих этапов

## Что сделано
- Согласованы полностью офлайн Android MVP, SQLite, React Native/TypeScript и FSRS на устройстве.
- Добавлены учебные программы, масштабируемая вложенность, экспорт/резервные копии, структура экранов и критерии приёмки.
- Зафиксированы два будущих репозитория: общее ядро всех клиентов и отдельно онлайн-микросервисы FastAPI/PostgreSQL.
- Определены шесть независимых ролей (добавлен Pentester), технический журнал, краткая контрольная точка и security gate PM.

- Зафиксирован поэтапный Git-процесс: атомарные коммиты, Conventional Commits, feature-ветки и проверка каждого этапа.

- Установлена граница автономной разработки Codex CLI: контрольная точка заранее и стоп при 10% остатка.

- Code Reviewer одобрил четыре файла каркаса npm workspaces (7f8b048) по результатам статической проверки. Programmer подтвердил установку и обнаружение storage в Docker без сети. QA PASS для 7f8b048 по npm ci и npm ls в изолированном контейнере.

- Docker Compose aa405a7 получил APPROVED и QA PASS. Один тест из одного прошёл, сеть отключена, node_modules изолирован. Проверка касается только Node.

- Миграция 001 для профилей и дерева категорий SQLite (4192a65). Code Reviewer APPROVED. QA PASS 4/4 в контейнере. Для LC-003 проверить имена из пробельных символов на уровне домена.

- Миграция 002 карточек и тегов (13bae8c). Code Reviewer APPROVED. Programmer 8/8 в Docker. QA PASS 8/8, включая три теста миграции 002.

- Миграция 003 для review_states и review_history (2d0b8ea). После исправления восстановления истории при смене формата Code Reviewer дал APPROVED, QA PASS 13/13 в Docker. UI N/A. Принято 2d0b8ea.

- Принят 9c9bbf3. Code Reviewer APPROVED и QA PASS для fsrs-smoke в Docker. При фиксированном времени в Node без сети Again дал +60 с, Good +600 с. Байт-код Hermes получен без исполнения.

- Диагностический APK 6011b81 подтвердил исполнение ts-fsrs 6.0.1 в Hermes в авиарежиме. Again +60 с и Good +600 с совпали с Node.
- Запуск миграций 001–003 при открытии SQLite (fc32723). Code Reviewer APPROVED, QA PASS 18/18 и typecheck в Docker.
- Коммит ec68bc7 подключает файловую expo-sqlite в apps/mobile. Code Reviewer APPROVED. Сборка двух APK заняла 2 мин 38 с. Подписи проверены, allowBackup=false, INTERNET отсутствует, отладка только в QA.
- QA PASS на emulator-5560 в авиарежиме. Release показал готовность. В QA хеш файла базы совпал после двух запусков. Подмена файла вызвала ошибку. После восстановления файла «Повторить» сработало в том же процессе, хеш совпал. Designer PASS для экранов готовности и ошибки.

- Коммит 0f5b668 добавил Docker lint и команду в README. Code Reviewer APPROVED, QA PASS, Designer N/A. Проверены 11 файлов, семь информационных рекомендаций, ошибок и предупреждений нет.

- QA PASS в чистом клоне 0f5b668 без хостового npm. Пройдены typecheck, check 18/18 и lint. Получены release и QA APK без повторной установки, Git в клоне чист. Настройка CI остаётся отдельной задачей.

- Коммит 7158b15 (LC-002) — владелец согласовал [минималистичный интерфейс и четыре вкладки](ui-design.md). Повторное ревью APPROVED. В Docker прошли typecheck, 3/3 тестов, lint по 19 файлам и сборка обоих APK. Android QA PASS в авиарежиме для навигации, сохранения темы после force-stop, экрана 320 dp при масштабе шрифта 1,3 и повтора открытия БД. Designer PASS по пяти скриншотам. Полировка и фирменное оформление позже.

- Последний принятый код 7d5e953 проверяет имена и пути тем, включая пробельные символы Unicode, пустые имена, NUL, разделитель > и 10 000 уровней. Reviewer APPROVED, Designer N/A. QA PASS в Docker — typecheck, 22/22, lint 21 файла с семью рекомендациями и mobile checked 3/3. APK LC-003 не собирали. AVD закрыт.

## Контрольная точка
- 28.12 в 02:24 по Киеву владелец возобновил работу. В 03:03 остаток 14%, обновление в 07:18:06. Стартовая точка ad1f5d5.
- Ветка feat/lc-003-categories от e3f5f23. Вне коммитов остаются AGENTS.md, docs/architecture.md, docs/requirements.md, docs/docker-development.md и docs/v2-question-bank.md.
- Транзакция FSRS ещё не реализована. Сохранение истории повторений после перезапуска Android не проверено.

## Что предстоит
1. По команде владельца сверить лимит. LC-003 — локальный профиль, создание и просмотр тем в SQLite. До первого импорта добавить packages/categories/package.json в этап deps файла apps/mobile/Dockerfile.
2. LC-003 — категории и карточки. LC-004 — за одну транзакцию записать историю и обновить срок. Проверить повтор со стабильным ID без двойного учёта, откат между записями, перезапуск и сравнение оценок при заданном времени.
3. LC-005 — CSV и резервные копии. LC-007 — программы, напоминания и статистика. LC-006 — полный регресс и сборка автономного APK.

После MVP — банк вопросов V2 (локальный документ docs/v2-question-bank.md). Миграции 002/003 и CSV v1 остаются без изменений. Для пары профиль и карточка сохраняется одно состояние, попытка имеет отдельный стабильный идентификатор. В V2 выбранный вопрос сохраняется до завершения попытки, включая перезапуск и retry.

Подробности — [development-log.md](development-log.md), архитектура — [architecture.md](architecture.md).

V3 (только будущий план): [v3-ai-learning.md](v3-ai-learning.md), опциональные AI-функции, local Ollama/mock и независимость от провайдера. MVP и V2 без изменений.

## Возобновление 28.12.2026 10:53 (Киев)

LC-003 в работе на feat/lc-003-categories. HEAD d6aa52e, принят 7d5e953. При старте оставалось 100% пятичасового и 86% недельного окна. Первый шаг — подключить categories в Docker deps и checked до импорта. Независимые проверки ожидаются. Затем локальный профиль и темы SQLite. Документы с локальными изменениями остаются вне коммита кода.

28.12.2026 10:56 (Киев) — LC-003 Docker. Programmer сообщил о прохождении tsc и 4/4 тестов checked. Reviewer APPROVED, Designer N/A, Pentester PASS по статической проверке. Ожидаются экспорт образа и QA. Остаток 94% / 85%.
28.12.2026 10:56 (Киев) — сборка checked завершена, QA PASS, включая разбор пути без сети. Следующий шаг — атомарный локальный коммит Docker.

28.12.2026 10:57 (Киев) — принят LC-003 Docker 3687f79, остаток 91% / 84%. Далее LC-003 storage — один локальный профиль, создание и чтение дерева тем, тесты SQLite на повторы и изоляцию. UI отдельным шагом после приёмки хранения.

28.12.2026 11:01 (Киев) — LC-003 storage в работе. Programmer сообщил о typecheck и 4/4 PASS в Docker без сети. Designer N/A, Reviewer APPROVED и Pentester PASS по коду. Ожидается QA. Последний принятый код 3687f79. Остаток 89% / 84%.

28.12.2026 11:02 (Киев) — принят LC-003 storage ebe4a8d. QA PASS в Docker, включая повторное открытие файла SQLite. Сохраняется предупреждение Node о типе пакета categories. Остаток 84% / 83%. Далее Библиотека с созданием и просмотром тем, проверка APK в авиарежиме и после перезапуска. Android пока не проверен.

28.12.2026 11:07 (Киев) — LC-003 UI. Docker checked 5/5 PASS, Reviewer APPROVED и Pentester PASS по коду. APK собирается. Эмулятор 5560 готов в авиарежиме с отключённым Wi-Fi. Ожидаются QA и Designer. Последний принятый код ebe4a8d. Остаток 82% / 83%.

28.12.2026 11:18 (Киев) — принят 9e9d20f. Библиотека прошла проверку release APK в авиарежиме после перезапуска, Designer одобрил обе палитры на 1080×2400. Остаток 68% / 81%. Далее LC-003 — создание и чтение flashcard и multiple_choice в SQLite для одного узла своего профиля. Локальные документы, включая V4, остаются вне коммитов кода.

28.12.2026 11:21 (Киев) — LC-003 cards storage. Docker typecheck и 10/10 тестов прошли, mobile checked прошёл после исправления настройки TypeScript. Designer N/A, Reviewer APPROVED и Pentester PASS по коду. Ожидается QA. Последний принятый код 9e9d20f. Остаток 63% / 80%.

28.12.2026 11:22 (Киев) — принят 5a749ea. QA подтвердила сохранность двух типов карточек после повторного открытия SQLite, изоляцию тем и отказ для неверных вариантов. Остаток 59% / 79%. Следующий шаг LC-003 — создание и просмотр обоих типов в Библиотеке, проверка на Android в авиарежиме.

28.12.2026 11:26 (Киев) — LC-003 cards UI. Docker checked 5/5, Reviewer APPROVED, Pentester PASS по коду. Ожидаются QA и Designer. Принят 5a749ea. Остаток 55% / 79%. После приёмки остаются редактирование, удаление и перенос тем и карточек с защитой дерева и истории, поиск, фильтрация, теги, локальный Markdown и подсветка кода. docs/v2-visual-polish.md сохранён отдельно.

28.12.2026 11:37 (Киев) — LC-003 cards UI не принят. Designer запросил единые интервалы и радиусы 12 dp. Исправление фокуса прошло Docker, требуется повторная проверка APK. Обязательна сверка всех изменённых экранов с утверждённым макетом в обеих темах, включая компактный экран и крупный шрифт. Последний принятый код 5a749ea. Остаток 42% / 77%.

28.12.2026 11:41 (Киев) — LC-003 cards UI. Исправлены фокус, интервалы, радиусы и адаптация переключателя. Reviewer APPROVED, повторный Pentester PASS по коду. Designer предварительно подтвердил правки. Финальный APK в очереди. Приёмка ожидает повторного QA и сверки новых кадров с макетом. Последний принятый код 5a749ea. Остаток 34% / 76%.

28.12.2026 11:59 (Киев) — LC-003 cards UI, пауза. Остаток 14% пятичасового окна и 72% недельного, обновления 28.12 в 15:39:49 и 04.01 в 02:18:06 соответственно. Последний принятый HEAD 5a749ea. Без staging, пять файлов в работе —  M apps/mobile/app/library.tsx,  M apps/mobile/src/ui.tsx,  M packages/storage/src/cards.ts,  M tests/library.test.cjs, ?? apps/mobile/src/NodeCards.tsx. AVD 5560 запущен.
QA подтвердил исправление фокуса, просмотр, двойную отправку и холодный перезапуск. Обе темы проверены. QA CHANGES_REQUESTED, Designer FAIL medium. При 320 dp и шрифте 1,3 клавиатура перекрывает Сохранить и Отмена даже в конце прокрутки (gate-small-flashbottom.png и gate-small-flashdismiss.png). Правка Programmer в ui.tsx не принята, прежние вердикты её не покрывают.
По решению владельца 11:49 MVP ограничен flashcard с обычным текстом и «Помню» / «Не помню». Отдельные проверки V2 прекращены. Схему и данные сохранить, перед релизом скрыть варианты ответов и исключить импорт multiple_choice. После разрешения и сверки лимитов проверить правку ui.tsx, повторно собрать release APK в Docker и передать QA и Designer для ретеста flashcard с открытой клавиатурой на 320 dp при 1,3 в обеих темах.

28.12.2026 16:02 (Киев) — LC-003 возобновлена. Остаток по данным координатора 99% за 5 ч и 72% за неделю. feat/lc-003-categories и dev на принятом 5a749ea. Незавершённые изменения сохранены. QA CHANGES_REQUESTED и Designer FAIL остаются открытыми до независимого ретеста. Сначала проверить ui.tsx, собрать release APK в Docker и проверить из Библиотеки создание обычной текстовой карточки на Android в авиарежиме при 320 dp и масштабе шрифта 1,3. В обеих темах с открытой клавиатурой должны быть доступны Сохранить и Отмена, сохранение создаёт одну запись, отмена не создаёт записей. Нужны свежие вердикты Reviewer и Pentester.

28.12.2026 16:26 (Киев) — LC-003. База 5a749ea. Остаток по данным координатора 75% / 68%. Docker release обычной текстовой формы 87729AAD, TypeScript PASS, mobile 5/5. Для проверки рядом с установленным приложением собран тот же исходный код с ID com.learningcards.mobile.lc003 (DC2CD439). Reviewer PASS, ручная проверка Pentester PASS. Приёмка открыта до независимых QA и Designer на 320 dp при 1,3 с клавиатурой в обеих темах.

28.12.2026 16:29 (Киев) — LC-003. PM принимает создание и просмотр текстовых карточек, HEAD fa26bda969f12fd801ddacac2155f1d500b39359 после 5a749ea. Reviewer, ручная проверка Pentester, QA и Designer PASS. Android проверен только на сборке DC2CD439 с суффиксом ID из-за несовпадения подписей. Остаток 67% / 67%. Задача продолжается в feat/lc-003-categories, далее SQLite CRUD, перенос, теги, поиск и фильтры. Интеграции в dev пока нет.

28.12.2026 16:34 (Киев) — LC-003. PM принимает слой SQLite 8abc5285fca4b6189da0ae65bac351db9cae59c9. Reviewer, QA и Pentester PASS, Designer N/A. Остаток 56% / 65%. Далее интерфейс Библиотеки для управления категориями и карточками, переноса, тегов, поиска и фильтров. Приёмка UI и интеграция в dev впереди.

28.12.2026 16:45 (Киев) — LC-003 UI управления библиотекой. База 8abc528. Docker TypeScript и mobile 5/5 PASS, APK A5EDA83D с суффиксом .lc003. Reviewer и Pentester PASS по коду. Ожидаются QA и Designer. Остаток 45% / 63%. Интеграция в dev заблокирована до приёмки и чистого рабочего дерева, имеются ранее созданные изменения вне задачи.

28.12.2026 16:57 (Киев) — LC-003 принята PM на feat/lc-003-categories, 65b57dca81b1d568d0529080e201ec72cdf8e609. Reviewer, QA, Designer и локальная проверка Pentester PASS. Android проверен на APK с суффиксом .lc003, системные диалоги визуально проверены только в светлой теме. Остаток 23% / 60%. Пауза до разрешения вопроса с прежними изменениями вне задачи. dev остаётся на 5a749ea, dev...HEAD 0/3. После подтверждения чистого дерева заново сверить историю, интегрировать локально в dev только fast-forward, затем начать LC-004 (атомарная запись FSRS) от обновлённой dev.

28.12.2026 17:11 (Киев) — Владелец явно разрешил завершить LC-003 и интегрировать её локально в dev; LC-004 не начинать до следующего поручения. Проверены оставшиеся изменения документации и эталон UI, cards.ts совпадает с принятым Git blob. Фиксация документов отдельным коммитом; dev является предком принятой feature, интеграция только fast-forward. Следующая сессия: LC-004 от актуальной dev, атомарная запись review history/state и возобновление после сбоя. Main и удалённые ветки не изменять.

### LC-007 — обновление 29.12.2026 03:52 Киев

Модель угроз и рекомендации Designer получены. Programmer начал хранение программ, QA готовит окружение. Следующий шаг — проверить хранение и совместимость резервных копий. Приёмка открыта. Остатки 92% за 5 ч и 99% за неделю.
