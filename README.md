# 🎵 Home Library Service

REST API service for managing personal music library with authentication, authorization, and comprehensive logging.

## 📋 Features

- ✅ **Authentication & Authorization** - JWT-based auth with access and refresh tokens
- ✅ **Logging** - Custom logging service with file rotation
- ✅ **Error Handling** - Global exception filter with standardized error responses
- ✅ **Docker** - Full containerization with hot reload support
- ✅ **Database** - PostgreSQL with Prisma ORM
- ✅ **API Documentation** - Swagger/OpenAPI
- ✅ **Testing** - E2E tests for authentication

## 🚀 Quick Start

### Prerequisites

- Docker & Docker Compose
- Git

### Installation

1. **Clone repository**
```bash
git clone https://github.com/MikhailMatsuyev/nodejs2025Q4-REST-service-containerization-docker-database-orm.git
cd nodejs2025Q4-REST-service-containerization-docker-database-orm
```

2. **Switch to dev branch**
```bash
git checkout dev
```

3. **Create environment file**
```bash
cp .env.example .env
```

4. **Start application with hot reload**
```bash
docker compose -f docker-compose.dev.yml up -d
```

5. **Check application status**
```bash
docker compose -f docker-compose.dev.yml ps
docker compose -f docker-compose.dev.yml logs app --tail=50
```

The application will be available at:
- **API**: http://localhost:4000
- **Swagger Documentation**: http://localhost:4000/doc

## 🧪 Testing

### Run authentication tests
```bash
docker compose -f docker-compose.dev.yml exec app npm run test:auth
```

Expected output:
```
Test Suites: 5 passed, 5 total
Tests:       27 passed, 27 total
```

### Run linter
```bash
docker compose -f docker-compose.dev.yml exec app npm run lint
```

### Run all tests
```bash
docker compose -f docker-compose.dev.yml exec app npm test
```

## 📚 API Endpoints

### Authentication
- `POST /auth/signup` - Register new user
- `POST /auth/login` - Login and get tokens
- `POST /auth/refresh` - Refresh access token

### Users (Protected)
- `GET /user` - Get all users
- `GET /user/:id` - Get user by ID
- `POST /user` - Create user
- `PUT /user/:id` - Update user
- `DELETE /user/:id` - Delete user

### Artists, Albums, Tracks, Favorites (Protected)
Similar CRUD endpoints available for artists, albums, tracks, and favorites.

## 🛠 Technology Stack

- **Runtime**: Node.js 24.x
- **Framework**: NestJS 10.x
- **Database**: PostgreSQL 16
- **ORM**: Prisma 6.x
- **Authentication**: JWT (jsonwebtoken)
- **Validation**: class-validator
- **API Docs**: Swagger/OpenAPI
- **Testing**: Jest
- **Containerization**: Docker & Docker Compose

## 📂 Project Structure

```
.
├── src/
│   ├── auth/              # Authentication module
│   │   ├── guards/        # JWT guards
│   │   ├── decorators/    # Public decorator
│   │   └── dto/           # Data transfer objects
│   ├── common/
│   │   ├── logging/       # Logging service & interceptor
│   │   └── filters/       # Global exception filter
│   ├── user/              # User module
│   ├── artist/            # Artist module
│   ├── album/             # Album module
│   ├── track/             # Track module
│   ├── favorites/         # Favorites module
│   └── prisma/            # Prisma service
├── test/                  # E2E tests
│   └── auth/              # Authentication tests
├── logs/                  # Application logs (auto-created)
├── prisma/                # Database schema
├── docker-compose.dev.yml # Development Docker config
└── .env                   # Environment variables
```

## ⚙️ Environment Variables

```env
# Application
NODE_ENV=development
PORT=4000

# Database
DATABASE_URL=postgresql://postgres:postgres@postgres:5432/home_library

# JWT
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret-key
JWT_ACCESS_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d

# Logging
LOG_LEVEL=VERBOSE
LOG_MAX_FILE_SIZE_KB=100
```

## 🐳 Docker Commands

### Start services
```bash
docker compose -f docker-compose.dev.yml up -d
```

### Stop services
```bash
docker compose -f docker-compose.dev.yml down
```

### Stop and remove volumes (clean database)
```bash
docker compose -f docker-compose.dev.yml down -v
```

### View logs
```bash
docker compose -f docker-compose.dev.yml logs -f app
```

### Restart services
```bash
docker compose -f docker-compose.dev.yml restart
```

### Rebuild and restart
```bash
docker compose -f docker-compose.dev.yml down
docker compose -f docker-compose.dev.yml up -d --build
```

## 📝 Logging

Application uses custom logging service with:

- **File rotation** - Logs rotate when reaching configured size (default: 100KB)
- **Separate error logs** - Errors logged to separate file
- **HTTP request/response logging** - All HTTP traffic logged
- **Log levels** - Configurable via `LOG_LEVEL` env variable

Logs are stored in `/app/logs/` directory inside container:
- `app-{timestamp}.log` - Application logs
- `error-{timestamp}.log` - Error logs

View logs:
```bash
docker compose -f docker-compose.dev.yml exec app ls -lh /app/logs/
docker compose -f docker-compose.dev.yml exec app cat /app/logs/app-*.log
```

## 🔒 Authentication Flow

1. **Signup**: `POST /auth/signup` with `{login, password}`
   - Password is hashed using bcrypt
   - Returns user data (password excluded)

2. **Login**: `POST /auth/login` with `{login, password}`
   - Returns `{accessToken, refreshToken}`

3. **Access Protected Routes**: Include JWT in headers
   ```
   Authorization: Bearer {accessToken}
   ```

4. **Refresh Token**: `POST /auth/refresh` with `{refreshToken}`
   - Returns new `{accessToken, refreshToken}`

## 🧹 Maintenance

### Database migrations
```bash
docker compose -f docker-compose.dev.yml exec app npx prisma migrate dev
```

### Prisma Studio (Database GUI)
```bash
docker compose -f docker-compose.dev.yml exec app npx prisma studio
```

### Reset database
```bash
docker compose -f docker-compose.dev.yml exec app npx prisma migrate reset
```

## 🐛 Troubleshooting

### Application not responding
```bash
# Check logs
docker compose -f docker-compose.dev.yml logs app --tail=100

# Restart services
docker compose -f docker-compose.dev.yml restart
```

### Port already in use
```bash
# Check what's using port 4000
lsof -i :4000

# Or change PORT in .env file
```

### Database connection issues
```bash
# Check PostgreSQL status
docker compose -f docker-compose.dev.yml ps postgres

# Check database logs
docker compose -f docker-compose.dev.yml logs postgres
```

### Clean start
```bash
# Remove all containers and volumes
docker compose -f docker-compose.dev.yml down -v

# Remove Docker images (optional)
docker rmi nodejs2025q4-rest-service-containerization-docker-database-orm-*

# Start fresh
docker compose -f docker-compose.dev.yml up -d --build
```

## 📄 License

MIT

## 👥 Author

Mikhail Matsuyev
