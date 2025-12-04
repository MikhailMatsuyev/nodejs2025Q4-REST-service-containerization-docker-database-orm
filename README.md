# Home Library Service 🎵

REST API для управления музыкальной библиотекой с поддержкой Docker и PostgreSQL.

## Технологии

- **Node.js** v22+ с TypeScript
- **NestJS** - фреймворк для построения REST API
- **PostgreSQL** 16 - реляционная база данных
- **Prisma** - современный ORM
- **Docker** - контейнеризация
- **Docker Compose** - оркестрация контейнеров

## Архитектура

```
┌─────────────────┐
│   Docker Host   │
│                 │
│  ┌───────────┐  │
│  │    App    │  │  Port: 4000
│  │ Container │◄─┼─────────► REST API
│  └─────┬─────┘  │
│        │        │
│  ┌─────▼─────┐  │
│  │ PostgreSQL│  │  Port: 5432
│  │ Container │  │
│  └───────────┘  │
│                 │
│  home-library-  │
│     network     │
└─────────────────┘
```

## Быстрый старт

### 1. Клонирование и установка

```bash
# Скопировать файлы в свой проект
cp -r * ~/IdeaProjects/lessons/nodejs2025Q4-service-2nd-part/

cd ~/IdeaProjects/lessons/nodejs2025Q4-service-2nd-part

# Создать .env файл
cp .env.example .env
```

### 2. Запуск с Docker (Рекомендуется)

```bash
# Собрать и запустить все контейнеры
docker-compose up -d

# Проверить статус
docker-compose ps

# Посмотреть логи
docker-compose logs -f app
```

API будет доступен: `http://localhost:4000`

### 3. Запуск в режиме разработки (без Docker)

```bash
# Установить зависимости
npm install

# Запустить PostgreSQL в Docker
docker-compose up -d postgres

# Применить миграции
npx prisma migrate dev

# Запустить приложение
npm run start:dev
```

## Docker команды

### Сборка и публикация образов

```bash
# Собрать образ приложения
npm run docker:build

# Или напрямую
docker build -t your-username/home-library-service:latest .

# Проверить безопасность образа
docker scan home-library-service:latest

# Или через npm script
npm run docker:scan

# Залогиниться в Docker Hub
docker login

# Запушить образ
docker tag home-library-service:latest your-username/home-library-service:latest
docker push your-username/home-library-service:latest
```

### Управление контейнерами

```bash
# Запустить все сервисы
docker-compose up -d

# Остановить все сервисы
docker-compose down

# Остановить и удалить volumes
docker-compose down -v

# Пересобрать и запустить
docker-compose up -d --build

# Посмотреть логи
docker-compose logs -f

# Логи конкретного сервиса
docker-compose logs -f app
docker-compose logs -f postgres

# Выполнить команду в контейнере
docker-compose exec app sh
docker-compose exec postgres psql -U postgres -d home_library
```

## Структура проекта

```
nodejs2025Q4-service-2nd-part/
├── docker/
│   └── postgres/
│       └── init.sql              # Инициализация БД
├── prisma/
│   ├── schema.prisma             # Prisma схема
│   └── migrations/               # Миграции БД
├── src/
│   ├── prisma/                   # Prisma модуль
│   │   ├── prisma.module.ts
│   │   └── prisma.service.ts
│   ├── user/                     # Модуль пользователей
│   ├── artist/                   # Модуль артистов
│   ├── album/                    # Модуль альбомов
│   ├── track/                    # Модуль треков
│   ├── favorites/                # Модуль избранного
│   ├── app.module.ts
│   └── main.ts
├── .dockerignore                 # Исключения для Docker
├── Dockerfile                    # Образ приложения
├── docker-compose.yml            # Оркестрация контейнеров
├── .env.example                  # Пример переменных окружения
└── package.json
```

## Переменные окружения

Создайте файл `.env` на основе `.env.example`:

```env
# Application
NODE_ENV=development
PORT=4000

# PostgreSQL
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=home_library
POSTGRES_PORT=5432

# Database URL для Prisma
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/home_library?schema=public
```

**Важно:** В Docker Compose `DATABASE_URL` автоматически формируется с использованием имени сервиса `postgres` вместо `localhost`.

## Prisma команды

```bash
# Сгенерировать Prisma Client
npm run prisma:generate

# Создать новую миграцию
npm run prisma:migrate

# Применить миграции (production)
npm run prisma:migrate:deploy

# Открыть Prisma Studio (GUI для БД)
npm run prisma:studio
```

## API Endpoints

### Users

```
POST   /user           - Создать пользователя
GET    /user           - Получить всех пользователей
GET    /user/:id       - Получить пользователя
PUT    /user/:id       - Обновить пароль
DELETE /user/:id       - Удалить пользователя
```

### Artists

```
POST   /artist         - Создать артиста
GET    /artist         - Получить всех артистов
GET    /artist/:id     - Получить артиста
PUT    /artist/:id     - Обновить артиста
DELETE /artist/:id     - Удалить артиста
```

### Albums

```
POST   /album          - Создать альбом
GET    /album          - Получить все альбомы
GET    /album/:id      - Получить альбом
PUT    /album/:id      - Обновить альбом
DELETE /album/:id      - Удалить альбом
```

### Tracks

```
POST   /track          - Создать трек
GET    /track          - Получить все треки
GET    /track/:id      - Получить трек
PUT    /track/:id      - Обновить трек
DELETE /track/:id      - Удалить трек
```

### Favorites

```
GET    /favs                    - Получить избранное
POST   /favs/track/:id         - Добавить трек в избранное
DELETE /favs/track/:id         - Удалить трек из избранного
POST   /favs/album/:id         - Добавить альбом в избранное
DELETE /favs/album/:id         - Удалить альбом из избранного
POST   /favs/artist/:id        - Добавить артиста в избранное
DELETE /favs/artist/:id        - Удалить артиста из избранного
```

## База данных

### Модели

1. **User** - пользователи системы
   - `id` (UUID)
   - `login` (unique)
   - `password` (hashed)
   - `version` (для отслеживания обновлений)

2. **Artist** - музыкальные исполнители
   - `id` (UUID)
   - `name`
   - `grammy` (boolean)

3. **Album** - музыкальные альбомы
   - `id` (UUID)
   - `name`
   - `year`
   - `artistId` (nullable, FK → Artist)

4. **Track** - музыкальные треки
   - `id` (UUID)
   - `name`
   - `duration` (seconds)
   - `artistId` (nullable, FK → Artist)
   - `albumId` (nullable, FK → Album)

5. **Favorites** - избранное (3 таблицы)
   - `FavoriteArtist`
   - `FavoriteAlbum`
   - `FavoriteTrack`

### Каскадное удаление

При удалении Artist/Album/Track:
- Связанные записи в других таблицах обновляются (`SET NULL`)
- Записи из Favorites удаляются (`CASCADE`)

## Тестирование

```bash
# Unit тесты
npm test

# E2E тесты
npm run test:e2e

# Coverage
npm run test:cov
```

## Проверка работы

### 1. Проверить здоровье приложения

```bash
curl http://localhost:4000/health
```

### 2. Создать пользователя

```bash
curl -X POST http://localhost:4000/user \
  -H "Content-Type: application/json" \
  -d '{
    "login": "testuser",
    "password": "password123"
  }'
```

### 3. Получить всех пользователей

```bash
curl http://localhost:4000/user
```

### 4. Подключиться к PostgreSQL

```bash
# Через docker-compose exec
docker-compose exec postgres psql -U postgres -d home_library

# Или через localhost (если порт 5432 открыт)
psql -h localhost -U postgres -d home_library
```

## Безопасность

### Dockerfile

- ✅ Multi-stage build (уменьшает размер образа)
- ✅ Non-root user для запуска приложения
- ✅ Minimal Alpine Linux образ
- ✅ Установлен `dumb-init` для правильной обработки сигналов
- ✅ Health check для мониторинга

### Docker Compose

- ✅ User-defined bridge network
- ✅ Health checks для PostgreSQL
- ✅ Автоматический restart контейнеров
- ✅ Volumes для персистентности данных
- ✅ Environment variables из .env

### Сканирование на уязвимости

```bash
# Установить Docker Scan (если еще не установлен)
docker scan --version

# Сканировать образ
docker scan home-library-service:latest

# Или использовать Trivy
docker run --rm -v /var/run/docker.sock:/var/run/docker.sock \
  aquasec/trivy image home-library-service:latest
```

## Производительность

### Оптимизации в Dockerfile

1. **Multi-stage build** - отдельные стадии для сборки и production
2. **Кэширование слоев** - `npm ci` выполняется только при изменении package.json
3. **Минимальный образ** - использование Alpine Linux (~50MB vs ~1GB)

### Оптимизации БД

1. **Connection pooling** - Prisma автоматически управляет пулом подключений
2. **Indexes** - автоматические индексы на UUID первичных ключах
3. **Prepared statements** - защита от SQL injection

## Мониторинг

### Просмотр логов

```bash
# Все логи
docker-compose logs -f

# Только приложение
docker-compose logs -f app

# Только БД
docker-compose logs -f postgres

# Последние 100 строк
docker-compose logs --tail=100 app
```

### Метрики контейнеров

```bash
# Использование ресурсов
docker stats

# Информация о конкретном контейнере
docker inspect home-library-app
```

## Troubleshooting

### Проблема: Приложение не может подключиться к БД

```bash
# Проверить, что PostgreSQL запущен
docker-compose ps postgres

# Проверить логи PostgreSQL
docker-compose logs postgres

# Проверить network
docker network inspect home-library-network
```

### Проблема: Миграции не применяются

```bash
# Применить миграции вручную
docker-compose exec app npx prisma migrate deploy

# Или пересоздать БД
docker-compose down -v
docker-compose up -d
```

### Проблема: Порт занят

```bash
# Найти процесс на порту 4000
lsof -i :4000

# Убить процесс
kill -9 <PID>

# Или изменить порт в .env
PORT=3000
```

## Deployment

### Production готовность

1. ✅ Используйте сильные пароли в production
2. ✅ Настройте SSL/TLS для PostgreSQL
3. ✅ Используйте secrets management (Docker Secrets, Kubernetes Secrets)
4. ✅ Настройте backup для PostgreSQL
5. ✅ Используйте reverse proxy (Nginx, Traefik)
6. ✅ Настройте rate limiting
7. ✅ Включите мониторинг (Prometheus, Grafana)

### Docker Hub

```bash
# Логин
docker login

# Tag образа
docker tag home-library-service:latest username/home-library-service:1.0.0

# Push
docker push username/home-library-service:1.0.0
docker push username/home-library-service:latest
```

## Лицензия

MIT

## Автор

Учебный проект для RS School Node.js Course 2025 Q4

---

## Полезные ссылки

- [NestJS Documentation](https://docs.nestjs.com/)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Docker Documentation](https://docs.docker.com/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
