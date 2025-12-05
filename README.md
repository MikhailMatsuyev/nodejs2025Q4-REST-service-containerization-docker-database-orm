# Home Library Service

REST API для управления музыкальной библиотекой (Users, Artists, Albums, Tracks, Favorites).

Стек: Node.js, NestJS, PostgreSQL, Prisma, Docker.

---

## 🚀 Быстрый старт

### 1. Клонировать репозиторий

```bash
git clone https://github.com/MikhailMatsuyev/nodejs2025Q4-REST-service-containerization-docker-database-orm.git
cd nodejs2025Q4-REST-service-containerization-docker-database-orm
```

### 2. Создать .env файл

```bash
cp .env.example .env
```

### 3. Запустить в Docker

```bash
# Development режим (с hot reload)
docker compose -f docker-compose.dev.yml up -d --build

# Или Production режим
docker compose up -d --build
```

### 4. Проверить статус

```bash
docker compose -f docker-compose.dev.yml ps
```

---

## 🧪 Тестирование API

API доступен на `http://localhost:4000`

### Users

```bash
# Создать пользователя
curl -X POST http://localhost:4000/user \
  -H "Content-Type: application/json" \
  -d '{"login":"john_doe","password":"password123"}'

# Получить всех пользователей
curl http://localhost:4000/user

# Получить пользователя по ID
curl http://localhost:4000/user/{id}

# Обновить пароль
curl -X PUT http://localhost:4000/user/{id} \
  -H "Content-Type: application/json" \
  -d '{"oldPassword":"password123","newPassword":"newpass456"}'

# Удалить пользователя
curl -X DELETE http://localhost:4000/user/{id}
```

### Artists

```bash
# Создать артиста
curl -X POST http://localhost:4000/artist \
  -H "Content-Type: application/json" \
  -d '{"name":"The Beatles","grammy":true}'

# Получить всех артистов
curl http://localhost:4000/artist

# Получить артиста по ID
curl http://localhost:4000/artist/{id}

# Обновить артиста
curl -X PUT http://localhost:4000/artist/{id} \
  -H "Content-Type: application/json" \
  -d '{"name":"The Beatles","grammy":true}'

# Удалить артиста
curl -X DELETE http://localhost:4000/artist/{id}
```

### Albums

```bash
# Создать альбом
curl -X POST http://localhost:4000/album \
  -H "Content-Type: application/json" \
  -d '{"name":"Abbey Road","year":1969,"artistId":"{artist_id}"}'

# Получить все альбомы
curl http://localhost:4000/album

# Получить альбом по ID
curl http://localhost:4000/album/{id}

# Обновить альбом
curl -X PUT http://localhost:4000/album/{id} \
  -H "Content-Type: application/json" \
  -d '{"name":"Abbey Road","year":1969,"artistId":"{artist_id}"}'

# Удалить альбом
curl -X DELETE http://localhost:4000/album/{id}
```

### Tracks

```bash
# Создать трек
curl -X POST http://localhost:4000/track \
  -H "Content-Type: application/json" \
  -d '{"name":"Come Together","duration":259,"artistId":"{artist_id}","albumId":"{album_id}"}'

# Получить все треки
curl http://localhost:4000/track

# Получить трек по ID
curl http://localhost:4000/track/{id}

# Обновить трек
curl -X PUT http://localhost:4000/track/{id} \
  -H "Content-Type: application/json" \
  -d '{"name":"Come Together","duration":259,"artistId":"{artist_id}","albumId":"{album_id}"}'

# Удалить трек
curl -X DELETE http://localhost:4000/track/{id}
```

### Favorites

```bash
# Получить все избранное
curl http://localhost:4000/favs

# Добавить трек в избранное
curl -X POST http://localhost:4000/favs/track/{track_id}

# Удалить трек из избранного
curl -X DELETE http://localhost:4000/favs/track/{track_id}

# Добавить альбом в избранное
curl -X POST http://localhost:4000/favs/album/{album_id}

# Удалить альбом из избранного
curl -X DELETE http://localhost:4000/favs/album/{album_id}

# Добавить артиста в избранное
curl -X POST http://localhost:4000/favs/artist/{artist_id}

# Удалить артиста из избранного
curl -X DELETE http://localhost:4000/favs/artist/{artist_id}
```

---

## 🔧 Полезные команды

```bash
# Посмотреть логи
docker compose -f docker-compose.dev.yml logs -f app

# Остановить контейнеры
docker compose -f docker-compose.dev.yml down

# Пересоздать с удалением данных
docker compose -f docker-compose.dev.yml down -v

# Подключиться к базе данных
docker compose -f docker-compose.dev.yml exec postgres psql -U postgres -d home_library

# Применить миграции вручную
docker compose -f docker-compose.dev.yml exec app npx prisma migrate deploy

# Открыть Prisma Studio
docker compose -f docker-compose.dev.yml exec app npx prisma studio
```

---

## 📋 Требования

- Docker >= 20.10
- Docker Compose >= 2.0

---

## 🎯 Пример полного workflow

```bash
# 1. Создать артиста
ARTIST=$(curl -s -X POST http://localhost:4000/artist \
  -H "Content-Type: application/json" \
  -d '{"name":"Pink Floyd","grammy":true}')
ARTIST_ID=$(echo $ARTIST | grep -o '"id":"[^"]*"' | cut -d'"' -f4)

# 2. Создать альбом
ALBUM=$(curl -s -X POST http://localhost:4000/album \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"The Wall\",\"year\":1979,\"artistId\":\"$ARTIST_ID\"}")
ALBUM_ID=$(echo $ALBUM | grep -o '"id":"[^"]*"' | cut -d'"' -f4)

# 3. Создать трек
TRACK=$(curl -s -X POST http://localhost:4000/track \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Another Brick in the Wall\",\"duration\":238,\"artistId\":\"$ARTIST_ID\",\"albumId\":\"$ALBUM_ID\"}")
TRACK_ID=$(echo $TRACK | grep -o '"id":"[^"]*"' | cut -d'"' -f4)

# 4. Добавить в избранное
curl -X POST http://localhost:4000/favs/artist/$ARTIST_ID
curl -X POST http://localhost:4000/favs/album/$ALBUM_ID
curl -X POST http://localhost:4000/favs/track/$TRACK_ID

# 5. Получить избранное
curl http://localhost:4000/favs
```

---

## 📖 Архитектура

```
┌─────────────────────────────────┐
│         Docker Compose          │
│                                 │
│  ┌──────────────────────────┐  │
│  │   NestJS App             │  │
│  │   Port: 4000             │  │
│  │   - REST API             │  │
│  │   - Prisma ORM           │  │
│  └───────────┬──────────────┘  │
│              │                  │
│              ↓                  │
│  ┌──────────────────────────┐  │
│  │   PostgreSQL 16          │  │
│  │   Port: 5432             │  │
│  │   Database: home_library │  │
│  └──────────────────────────┘  │
│                                 │
│   home-library-network          │
└─────────────────────────────────┘
```

---

## 🗄️ Модели данных

- **User** - пользователи системы (id, login, password, version)
- **Artist** - музыкальные исполнители (id, name, grammy)
- **Album** - музыкальные альбомы (id, name, year, artistId)
- **Track** - музыкальные треки (id, name, duration, artistId, albumId)
- **Favorites** - избранное (FavoriteArtist, FavoriteAlbum, FavoriteTrack)

---

## 📝 Лицензия

MIT
