# Инструкция по миграции существующего проекта на Docker + PostgreSQL + Prisma

## Шаг 1: Подготовка

```bash
# Перейти в директорию проекта
cd ~/IdeaProjects/lessons/nodejs2025Q4-service-2nd-part

# Создать бэкап (на всякий случай)
cd ..
cp -r nodejs2025Q4-service-2nd-part nodejs2025Q4-service-2nd-part-backup
cd nodejs2025Q4-service-2nd-part
```

## Шаг 2: Копирование файлов Docker

Скопируй следующие файлы из архива в свой проект:

```bash
# Docker файлы
.dockerignore
Dockerfile
docker-compose.yml

# PostgreSQL init script
docker/postgres/init.sql

# Prisma
prisma/schema.prisma

# Environment
.env.example
```

## Шаг 3: Добавление Prisma модуля

Создай новую папку `src/prisma/`:

```bash
mkdir -p src/prisma
```

Скопируй файлы:
- `src/prisma/prisma.module.ts`
- `src/prisma/prisma.service.ts`

## Шаг 4: Обновление package.json

Добавь зависимости в `package.json`:

```json
{
  "dependencies": {
    "@prisma/client": "^6.1.0"
  },
  "devDependencies": {
    "prisma": "^6.1.0"
  },
  "scripts": {
    "prisma:generate": "prisma generate",
    "prisma:migrate": "prisma migrate dev",
    "prisma:migrate:deploy": "prisma migrate deploy",
    "prisma:studio": "prisma studio",
    "docker:build": "docker build -t home-library-service:latest .",
    "docker:scan": "docker scan home-library-service:latest",
    "docker:up": "docker-compose up -d",
    "docker:down": "docker-compose down",
    "docker:logs": "docker-compose logs -f"
  }
}
```

## Шаг 5: Установка зависимостей

```bash
npm install
```

## Шаг 6: Настройка .env

```bash
# Создать .env
cp .env.example .env

# Отредактировать при необходимости
nano .env
```

## Шаг 7: Обновление app.module.ts

Добавь `PrismaModule` в imports:

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module'; // ← Добавить

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule, // ← Добавить
    // ... остальные модули
  ],
})
export class AppModule {}
```

## Шаг 8: Обновление сервисов

### Пример: User Service

**Было (in-memory):**

```typescript
import { Injectable } from '@nestjs/common';
import { StorageService } from '../storage/storage.service';

@Injectable()
export class UserService {
  constructor(private readonly storage: StorageService) {}

  async create(dto: CreateUserDto) {
    const user = { id: randomUUID(), ...dto };
    this.storage.users.set(user.id, user);
    return user;
  }

  async findAll() {
    return Array.from(this.storage.users.values());
  }
}
```

**Стало (Prisma):**

```typescript
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateUserDto) {
    return this.prisma.user.create({
      data: dto,
    });
  }

  async findAll() {
    return this.prisma.user.findMany();
  }
}
```

### Изменения в других сервисах

Аналогично обнови:
- `src/artist/artist.service.ts`
- `src/album/album.service.ts`
- `src/track/track.service.ts`
- `src/favorites/favorites.service.ts`

**Шаблон замены:**

1. Убери `StorageService` injection
2. Добавь `PrismaService` injection
3. Замени `this.storage.users.get()` на `this.prisma.user.findUnique()`
4. Замени `Array.from(this.storage.users.values())` на `this.prisma.user.findMany()`

## Шаг 9: Удаление StorageService (опционально)

Если больше не нужен in-memory storage:

```bash
# Удалить модуль
rm -rf src/storage

# Убрать из app.module.ts
# StorageModule
```

## Шаг 10: Генерация Prisma Client

```bash
npx prisma generate
```

## Шаг 11: Первый запуск с Docker

### Вариант A: Полный Docker (рекомендуется)

```bash
# Собрать и запустить
docker-compose up -d --build

# Проверить логи
docker-compose logs -f

# Проверить работу
curl http://localhost:4000/user
```

### Вариант B: Локальная разработка + Docker PostgreSQL

```bash
# Запустить только PostgreSQL
docker-compose up -d postgres

# Проверить подключение
docker-compose exec postgres psql -U postgres -d home_library

# Применить миграции
npx prisma migrate dev --name init

# Запустить приложение локально
npm run start:dev
```

## Шаг 12: Создание первой миграции

```bash
# Если еще не создана миграция
npx prisma migrate dev --name init

# Prisma создаст SQL файлы в prisma/migrations/
```

## Шаг 13: Проверка работы

```bash
# Создать пользователя
curl -X POST http://localhost:4000/user \
  -H "Content-Type: application/json" \
  -d '{"login": "test", "password": "123456"}'

# Получить всех пользователей
curl http://localhost:4000/user

# Проверить БД напрямую
docker-compose exec postgres psql -U postgres -d home_library -c "SELECT * FROM users;"
```

## Шаг 14: Публикация в Docker Hub

```bash
# Логин
docker login

# Собрать образ
docker build -t your-username/home-library-service:1.0.0 .

# Tag как latest
docker tag your-username/home-library-service:1.0.0 your-username/home-library-service:latest

# Push
docker push your-username/home-library-service:1.0.0
docker push your-username/home-library-service:latest
```

## Частые проблемы

### 1. Prisma Client не найден

```bash
npx prisma generate
```

### 2. Миграции не применяются

```bash
# Удалить БД и пересоздать
docker-compose down -v
docker-compose up -d postgres
npx prisma migrate dev
```

### 3. Порт 5432 занят

```bash
# Изменить порт в .env
POSTGRES_PORT=5433

# И в docker-compose.yml
ports:
  - "5433:5432"
```

### 4. Приложение не подключается к БД

Проверь `DATABASE_URL` в `.env`:

```env
# Для локальной разработки
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/home_library?schema=public

# Для Docker (в docker-compose.yml уже настроено)
DATABASE_URL=postgresql://postgres:postgres@postgres:5432/home_library?schema=public
```

## Checklist миграции

- [ ] Скопированы Docker файлы
- [ ] Создан Prisma модуль
- [ ] Обновлен package.json
- [ ] Установлены зависимости
- [ ] Создан .env
- [ ] Добавлен PrismaModule в app.module.ts
- [ ] Обновлены все сервисы (User, Artist, Album, Track, Favorites)
- [ ] Удален StorageModule (если не нужен)
- [ ] Выполнен `npx prisma generate`
- [ ] Создана первая миграция
- [ ] Запущен Docker Compose
- [ ] Проверена работа API
- [ ] Образ запушен в Docker Hub

## Следующие шаги

1. Добавить E2E тесты
2. Настроить CI/CD
3. Добавить Swagger документацию
4. Настроить логирование
5. Добавить аутентификацию (JWT)

## Полезные команды

```bash
# Пересобрать и перезапустить
docker-compose up -d --build

# Остановить все
docker-compose down

# Удалить volumes (БД будет очищена!)
docker-compose down -v

# Посмотреть логи
docker-compose logs -f app

# Выполнить команду в контейнере
docker-compose exec app sh

# Открыть Prisma Studio
npx prisma studio

# Применить миграции в production
npx prisma migrate deploy
```
