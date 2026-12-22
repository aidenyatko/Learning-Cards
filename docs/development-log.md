# Learning Cards — технический журнал действий

Владелец: Project Manager. Дополнять после каждого содержательного действия или ответа роли, включая промежуточные результаты, до следующей передачи задачи. Записи хронологические. Краткое состояние для пользователя — [project-status.md](project-status.md).

## Формат события

`YYYY-MM-DD HH:mm (Киев) | ID задачи | роль | тип | действие / результат | доказательство (файл, diff, тест, коммит) | следующий шаг`

Типы: START, DESIGN, IMPLEMENT, REVIEW, TEST, FIX, HANDOFF, BLOCKED, DECISION, COMMIT, DONE. Раздельно фиксировать ответы Designer/Reviewer, изменения Programmer, проверки QA, решения PM. Не включать секреты, полные транскрипты и скрытые рассуждения. Непроведённые проверки — NOT_VERIFIED.

## Журнал событий

- 22.12.2026 — создана документация MVP, стек React Native + FastAPI и пример CSV. Разработка не запускалась.
- 22.12.2026 — закреплены Programmer, Code Reviewer, QA Tester, UI/UX Designer и Project Manager; открыт журнал прогресса.
- 22.12.2026 — PM, DECISION: разделены технический журнал для агентов и краткая контрольная точка для пользователя; обновлены требования и правила Codex.

- 23.12.2026 00:11 (Киев) | LC-001 | PM | DECISION | Владелец согласовал полностью автономный Android MVP на SQLite, локальный FSRS/TypeScript, учебные программы, неограниченную вложенность данных и два репозитория для клиентов/будущего backend. Обновлены README, AGENTS, requirements, decisions, architecture и project-status. Реализация и создание репозиториев не запускались.
- 23.12.2026 00:13 (Киев) | LC-001 | PM | DECISION | Закреплён реальный инкрементальный Git-процесс: атомарные коммиты по шагам, ветки, целевые тесты, независимая приёмка, журнал hash и ограничение push/merge. AGENTS.md, requirements.md, project-status.md обновлены. Git не инициализирован, реализация не начиналась.
- 23.12.2026 00:15 (Киев) | LC-001 | PM | DECISION | Введён обязательный контроль почасового лимита Codex CLI, подготовка контрольной точки при приближении к 10% и остановка реализации/проверок после порога. AGENTS.md, requirements.md, project-status.md обновлены. Разработка не запускалась.
- 23.12.2026 00:20 (Киев) | LC-001 | PM | START | Владелец разрешил реализацию. Координатор подтвердил остаток 75% окна 300 минут, обновление в 01:31 по Киеву. Состояние сверено, Git и приложение отсутствуют.
- 23.12.2026 00:21 (Киев) | LC-001 | Programmer, PM | DECISION | Согласованы базовый коммит документации на main и отдельный проверяемый каркас на feat/lc-001-workspace.
- 23.12.2026 00:21 (Киев) | LC-001 | Programmer | BLOCKED | git init -b main завершился с кодом 1, .git: Permission denied. Коммитов и кода нет. Проверки NOT_VERIFIED.
- 23.12.2026 00:21 (Киев) | LC-001 | Designer | DESIGN | Предложены отдельные блоки FSRS и программ, создание карточки и импорт CSV в пустой базе, общие темы и доступные компоненты packages/ui. Согласование в LC-002. UI NOT_VERIFIED.
- 23.12.2026 00:21 (Киев) | LC-001 | Code Reviewer | REVIEW | git status -sb подтвердил отсутствие репозитория. Diff кода отсутствует, ревью неприменимо, APPROVED не выдан.
- 23.12.2026 00:21 (Киев) | LC-001 | QA Tester | BLOCKED | Нет package.json, тестов, APK. Запуск и проверки не выполнялись, PASS не выдан.
- 23.12.2026 00:21 (Киев) | LC-001 | PM | BLOCKED | Все пять ролей вызваны. Остаток по измерениям координатора 74% в 00:20:50 и 72% в 00:21:19, сброс в 01:31:05. Принятых коммитов и изменений кода нет. После разрешения записи в .git повторно проверить лимит и выполнить git init -b main.
- 23.12.2026 00:29 (Киев) | LC-001 | PM | START | Возобновление. Остаток 69% в 00:29:06. git status -sb подтвердил main без коммитов. Programmer проверяет возможность базового коммита.
- 23.12.2026 00:29 (Киев) | LC-001 | Programmer | BLOCKED | git add для 8 файлов завершился с кодом 1. Создание .git/index.lock запрещено (Permission denied). Staged diff и commit не выполнялись.
- 23.12.2026 00:29 (Киев) | LC-001 | PM | BLOCKED | Координатор подтвердил отсутствие index.lock и запрет записи профилем .git. В 00:29:38 остаток 69%, обновление 01:31:04. После разрешения записи проверить лимит, повторить git add без git init. Коммитов, кода и новых вердиктов нет.
- 23.12.2026 00:31 (Киев) | LC-001 | PM | BLOCKED | Владелец явно разрешил запись. Координатор повторил git add -- README.md, код 1 при создании .git/index.lock. Профиль разрешает только чтение .git, эскалация отключена. В 00:30:08 остаток 67%, обновление 01:31:05.
- 23.12.2026 00:55 (Киев) | LC-001 | PM | START | Возобновление. Остаток 66% в 00:54:53. В индексе main восемь ожидаемых файлов. Programmer проверяет базовый коммит, PM ведёт журналы вне индекса.
- 23.12.2026 00:55 (Киев) | LC-001 | Designer | DESIGN | У базового коммита и структуры хранения нет экранов. Визуальная приёмка открыта до появления работающего Android UI.
- 23.12.2026 00:57 (Киев) | LC-001 | PM | COMMIT | Координатор проверил список и git diff --cached --check, затем создал базовый коммит 5d33fd3 на main с повышенными правами. 8 файлов, 253 строки.
- 23.12.2026 00:58 (Киев) | LC-001 | Programmer | REVIEW | Проверка staged diff восьми файлов без замечаний. Повторная команда после разрешения получила пустой индекс, повторного коммита нет.
- 23.12.2026 00:58 (Киев) | LC-001 | PM | DECISION | Подтверждена рабочая ветка feat/lc-001-foundation от 5d33fd3 вместо предварительной feat/lc-001-workspace.
- 23.12.2026 00:59 (Киев) | LC-001 | PM | REVIEW | Координатор подтвердил чистый git show --check для 5d33fd3, остаток 62% в 00:58:45.
- 23.12.2026 00:59 (Киев) | LC-001 | Code Reviewer | REVIEW | git show --name-status 5d33fd3 подтвердил семь Markdown-файлов и examples/cards.csv. Ревью кода неприменимо.
- 23.12.2026 00:59 (Киев) | LC-001 | QA Tester | TEST | PASS только для 5d33fd3. git ls-tree подтвердил 8 ожидаемых файлов. CSV соответствует требованиям, 7 полей, 3 непустых пути, две flashcard с пустыми вариантами и одна multiple_choice с тремя уникальными неверными ответами. Импорт не проверялся.
- 23.12.2026 00:59 (Киев) | LC-001 | PM | START | Начат следующий шаг LC-001, каркас npm workspaces с packages/storage. Остаток 60% в 00:59:14.
- 23.12.2026 00:59 (Киев) | LC-001 | Programmer | IMPLEMENT | Подтверждён npm 11.12.1. Каркас и packages/storage создаются без внешних зависимостей.
- 23.12.2026 01:03 (Киев) | LC-001 | Programmer | BLOCKED | Каркас создан. Локальный npm install --offline --ignore-scripts --no-audit --no-fund вернул EPERM при создании symlink. Успех npm ls не подтверждён. Эскалация прервана, проверка переносится в Docker.
- 23.12.2026 01:03 (Киев) | LC-001 | PM | DECISION | Обнаружены внешние инструкции о запуске через Docker. До обнаружения координатор запустил npm config get package-lock и npm ls --workspaces --offline на хосте, список пуст. Compose v5.3.0. После недоступности движка координатор выполнил docker desktop start --detach и подтвердил Engine 29.6.1. Остаток 56% в 01:03.
- 23.12.2026 01:06 (Киев) | LC-001 | Code Reviewer | REVIEW | APPROVED для .gitignore, package.json, package-lock.json и packages/storage/package.json. Манифесты private, ссылка и версия согласованы, зависимости и артефакты исключены. Только статическое ревью.
- 23.12.2026 01:07 (Киев) | LC-001 | PM | DECISION | Владелец подтвердил выполнение через Docker и отдельные команды Git. Остаток 51% в 01:07:10.
- 23.12.2026 01:11 (Киев) | LC-001 | PM | START | Возобновление, 50% в 01:10:34. Четыре файла каркаса в индексе. Следующий шаг согласно docs/docker-development.md — отдельный Dockerfile/Compose и проверка документированных команд.
- 23.12.2026 01:11 (Киев) | LC-001 | Programmer | TEST | node:24.15.0-bookworm-slim --network none, learning-cards-modules volume-nocopy. npm install --offline --ignore-scripts --no-audit --no-fund && npm ls --workspaces завершились с кодом 0, найден @learning-cards/storage@0.0.0.
- 23.12.2026 01:12 (Киев) | LC-001 | Programmer | COMMIT | 7f8b048 — каркас npm workspaces и storage. Проверен staged diff четырёх файлов. Следующий шаг Docker Compose.
- 23.12.2026 01:12 (Киев) | LC-001 | QA Tester | TEST | PASS каркаса 7f8b048. После отказа Docker API в песочнице одобренный запуск node:24.15.0-bookworm-slim --network none, readonly workspace и learning-cards-qa-modules volume-nocopy завершился 0. npm ci --offline --ignore-scripts --no-audit --no-fund добавил один пакет. npm ls --workspaces показал @learning-cards/storage@0.0.0 -> ./packages/storage. Хостовый npm не использовался.
- 23.12.2026 01:13 (Киев) | LC-001 | Programmer | IMPLEMENT | Подготовлены Dockerfile с digest Node 24.15.0, Compose check, .dockerignore, тест и README.
- 23.12.2026 01:13 (Киев) | LC-001 | Programmer | TEST | docker compose build check и docker compose up --abort-on-container-exit --exit-code-from check check завершились с кодом 0, по одному успешному тесту. Использованы npm ci --offline и том learningcards_modules.
- 23.12.2026 01:13 (Киев) | LC-001 | Code Reviewer | REVIEW | APPROVED для Dockerfile, .dockerignore, compose.yaml, tests/workspace.test.cjs и README. Статически проверены digest, lockfile, ограниченный контекст, отключение сети при установке и проверке, изоляция named volume.
- 23.12.2026 01:14 (Киев) | LC-001 | Programmer | COMMIT | aa405a7 — проверка каркаса в Docker Compose. staged --check завершился с кодом 0, пять целевых файлов.
- 23.12.2026 01:14 (Киев) | LC-001 | QA Tester | TEST | PASS для aa405a7. docker compose build check и docker compose up --abort-on-container-exit --exit-code-from check check вернули 0, storage resolves to the local workspace 1/1. docker inspect learningcards-check-1 подтвердил NetworkMode none и единственный том learningcards_modules → /workspace/node_modules, без хостового npm.
- 23.12.2026 01:14 (Киев) | LC-001 | PM | DECISION | После aa405a7 запланированы профили и дерево категорий SQLite с контейнерными проверками. Остаток 41% в 01:14:12.
- 23.12.2026 01:15 (Киев) | LC-001 | Programmer | START | Начата 001_profiles_categories.sql. Планируются внешние ключи в пределах профиля, UUID, UTC в миллисекундах, уникальность корней и соседей, запрет циклов, тесты в Docker.
- 23.12.2026 01:15 (Киев) | LC-001 | Programmer | TEST | 001_profiles_categories.sql и тесты готовы. docker compose up --build --abort-on-container-exit --exit-code-from check check дал код 0, 5/5 (4 SQLite, 1 workspace). Проверены 32 уровня, перемещение, циклы пакетной вставки, межпрофильный FK, дубли.
- 23.12.2026 01:16 (Киев) | LC-001 | Code Reviewer | REVIEW | APPROVED для миграции 001, tests/categories.test.cjs и Docker. Проверены составные FK, индексы имён, защита от циклов, включение SQL и тестов в Docker. Для LC-003 нужна доменная валидация пробельных символов помимо простого пробела, который обрабатывает SQLite trim.
- 23.12.2026 01:17 (Киев) | LC-001 | QA Tester | TEST | PASS миграции 001. docker compose build check и docker compose run --rm --no-deps check node --test tests/categories.test.cjs вернули 0, 4/4 без пропусков. Версия, UUID, порядок времени, уникальность и изоляция профилей, циклы при переносе и атомарный отказ циклической вставки.
- 23.12.2026 01:19 (Киев) | LC-001 | PM | COMMIT | Координатор создал 4192a65 после паузы Programmer на коммите и чистого git diff --cached --check. Миграция 001 принята. Остаток 31% в 01:19:31. Далее миграция карточек.
- 23.12.2026 01:20 (Киев) | LC-001 | Programmer | START | Подтверждён 4192a65, команда Programmer прервана. Для 002 запланированы правильный ответ и 2–3 неверных варианта в cards с CHECK, представление answer_options и связь card_tags.
- 23.12.2026 01:20 (Киев) | LC-001 | Programmer | TEST | Миграция 002 готова, Docker Compose check с пересборкой завершился с кодом 0, 8/8. Три новых теста форматов, количества и уникальности вариантов, FK карточек и тегов. Список файлов передан координатору.
- 23.12.2026 01:21 (Киев) | LC-001 | Code Reviewer | REVIEW | APPROVED по статическому ревью 002_cards.sql, tests/cards.test.cjs, .dockerignore. Проверены формат карточек и ответов, составные FK, каскад тегов, тесты и включение в Docker. Для LC-005 нужна нормализация пробельных символов в домене.
- 23.12.2026 01:22 (Киев) | LC-001 | PM | COMMIT | Координатор подтвердил 13bae8c (миграция 002), staged check прошёл, фиксированные команды работают. Остаток 24% в 01:22:22. Следующий шаг 003 review_states, review_history.
- 23.12.2026 01:23 (Киев) | LC-001 | QA Tester | TEST | PASS 002. Первый compose run прерван. docker compose up --build --abort-on-container-exit --exit-code-from check check вернул 0, 8/8 без пропусков. Три теста 002 проверили единственный правильный ответ, форматы, количество и дубли вариантов, изоляцию карточек и тегов по профилю.
- 23.12.2026 01:24 (Киев) | LC-001 | PM | HANDOFF | Принят 13bae8c, 8/8 в Docker. Остаток 22% в 01:23:52, обновление 01:31:05. На момент сверки вне коммитов журналы, AGENTS.md, docs/architecture.md, docs/requirements.md, docs/docker-development.md. Незавершённого кода нет. LC-001 открыта. Далее сверить лимит и перейти к 003.
