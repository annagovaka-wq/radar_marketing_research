# Радар исследований о знакомствах

Публичный сайт на Next.js и Vercel. Карточки, тренды и слабые сигналы находятся в Neon Postgres. Текущие проверенные записи перенесены в `data/bootstrap.json` для первоначального импорта.

## Развёртывание

1. Подключить личный GitHub-репозиторий к проекту Vercel.
2. Подключить Neon Postgres к проекту и указать `DATABASE_URL` для Production.
3. Сохранить случайный длинный `RADAR_WRITE_TOKEN` как секрет проекта Vercel, если нужен прямой API записи.
4. Сборка Production создаёт таблицы и добавляет данные из `data/bootstrap.json` и `data/inbox/*/*.json`. Повторный запуск безопасен: URL карточки уникален после удаления UTM-меток.

Для локальной проверки сборки: `npm ci && npm run build`. Сборка без `VERCEL_ENV=production` не обращается к базе.

## Обновление по расписанию

Задача карточек записывает один JSON-массив за запуск в `data/inbox/cards/YYYY-MM-DD.json`. Задача трендов записывает один объект с массивами `trends` и `weak_signals` в `data/inbox/trend-updates/YYYY-MM-DD.json`. Обе задачи сначала читают опубликованные карточки и их ID через `GET /api/radar`, затем пишут в основную ветку через подключение GitHub в ChatGPT без ключа в тексте задачи. Коммит запускает Vercel Production build, который добавляет записи в Neon. Задачи проверяют результат повторным чтением `/api/radar`.

`POST /api/write/cards`, `/api/write/trends` и `/api/write/weak-signals` — запасной адрес записи. Он требует `Authorization: Bearer <RADAR_WRITE_TOKEN>`; токен хранится только в Vercel. Публичные посетители могут только читать страницы.
