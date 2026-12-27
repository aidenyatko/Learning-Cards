# Learning Cards

Рабочее название персонального приложения для обучения карточками и тестами, подготовки к собеседованиям и повторения материала по FSRS. Android MVP полностью офлайн: один локальный профиль, SQLite, учебные программы, категории и подкатегории, CSV, статистика и локальные напоминания.

**Выбранная архитектура:** React Native + Expo + TypeScript; общая клиентская логика в монорепозитории с будущими web/desktop. Отдельный будущий backend: микросервисы FastAPI/PostgreSQL, без разработки или сетевых зависимостей в MVP.

- [Требования MVP](docs/requirements.md)
- [Архитектура](docs/architecture.md)
- [Решения и открытые вопросы](docs/decisions.md)
- [Инструкции агентов](AGENTS.md)
- [Текущий статус](docs/project-status.md)
- [Пример CSV](examples/cards.csv)

## Проверка каркаса LC-001

В корне проекта с Docker Compose v2 выполните

```sh
docker compose build check
docker compose up --abort-on-container-exit --exit-code-from check check
```

Повторяйте сборку после изменения файлов. Для первой загрузки образа Node нужен интернет.
Сервис без сети устанавливает зависимости по lockfile в именованный том, выводит список
пакетов и проверяет ссылку на локальный пакет хранения. Установка Node на хосте не нужна.
Сборка APK и проверки TypeScript появятся на следующих этапах [плана](docs/docker-development.md).

## Проверка FSRS и компилятора Hermes

В корне проекта выполните

```sh
docker compose build fsrs-smoke
docker compose run --rm fsrs-smoke
```

Отдельный сервис для Linux x86-64 скачивает зависимости при сборке по
`tools/fsrs-smoke/package-lock.json`. Основной сервис `check` их не использует.
При запуске сеть отключена. Проверка сверяет версии React, React Native и
expo-sqlite с Expo, а компилятор Hermes с React Native. Затем esbuild собирает
браузерный пакет ES2019 с ts-fsrs. Node выполняет его с фиксированным временем
и проверяет, что для новой карточки Again назначает повторение раньше Good.
Hermes компилирует тот же пакет в HBC. Исполнение байткода, работа SQLite
на устройстве и офлайн-запуск APK требуют отдельной проверки на Android.
