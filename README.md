# ⚖️ Великий Уравнитель

Сервис для разделения совместных расходов.

## Технологии

- **Frontend:** React + Vite + Tailwind CSS
- **Backend:** PocketBase (SQLite)
- **Хостинг:** Render (бесплатно)

## Структура

```
frontend/          # React приложение
pocketbase/        # PocketBase + миграции
  pb_migrations/   # Схема БД (JS миграции)
  pb_hooks/        # Серверные хуки
  pb_public/       # Статика (собранный фронтенд)
  Dockerfile       # Для деплоя на Render
```

## Локальный запуск

### PocketBase
```bash
cd pocketbase/
# Скачать бинарник https://github.com/pocketbase/pocketbase/releases
./pocketbase serve --http 0.0.0.0:8090
```

### Frontend (dev)
```bash
cd frontend/
npm install
VITE_PB_URL=http://localhost:8090 npm run dev
```

## Деплой на Render

1. Пушь репо на GitHub
2. Render Dashboard → New Web Service
3. Подключи репо, выбери Dockerfile
4. Добавь Persistent Disk на /pb/pb_data
5. Deploy!

## API

- `GET /api/collections/groups/records` — список групп
- `POST /api/collections/groups/records` — создать группу
- `GET /api/collections/members/records?filter=groupId='...'` — участники
- `POST /api/collections/members/records` — добавить участника
- `GET /api/collections/expenses/records?filter=groupId='...'` — расходы
- `POST /api/collections/expenses/records` — добавить расход

## Admin UI

`/_/` — админка PocketBase
