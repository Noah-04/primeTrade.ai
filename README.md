# TaskFlow — Scalable REST API with Authentication & RBAC

A full-stack task management application featuring JWT authentication, role-based access control, and a modern React frontend.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js, Express.js |
| Database | PostgreSQL, Prisma ORM |
| Auth | JWT (access + refresh tokens), bcrypt |
| Validation | Zod |
| API Docs | Swagger (OpenAPI 3.0) |
| Frontend | React, Vite, Axios |
| Deployment | Docker, Docker Compose |

## Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm

### 1. Clone & Install

```bash
git clone <repo-url>
cd Oxygen-innovation

# Backend
cd backend
npm install
cp .env.example .env   # Update DATABASE_URL with your credentials

# Frontend
cd ../frontend
npm install
```

### 2. Database Setup

```bash
cd backend
npx prisma migrate dev --name init
npx prisma generate
```

### 3. Run Development Servers

```bash
# Terminal 1 — Backend (port 5000)
cd backend
npm run dev

# Terminal 2 — Frontend (port 5173)
cd frontend
npm run dev
```

### 4. Access

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:5000/api |
| API Docs (Swagger) | http://localhost:5000/api/docs |
| Health Check | http://localhost:5000/api/health |

## Docker Deployment (One Command)

```bash
docker compose up --build
```

This starts PostgreSQL, Backend, and Frontend together. Access at `http://localhost`.

## API Endpoints

### Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/v1/auth/register` | ❌ | Register new user |
| POST | `/api/v1/auth/login` | ❌ | Login, returns tokens |
| POST | `/api/v1/auth/refresh` | ❌ | Refresh access token |
| POST | `/api/v1/auth/logout` | ✅ | Invalidate refresh token |
| GET | `/api/v1/auth/me` | ✅ | Get current user profile |

### Tasks (CRUD)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/v1/tasks` | ✅ | List tasks (paginated, filterable) |
| GET | `/api/v1/tasks/:id` | ✅ | Get single task |
| POST | `/api/v1/tasks` | ✅ | Create task |
| PUT | `/api/v1/tasks/:id` | ✅ | Update task |
| DELETE | `/api/v1/tasks/:id` | ✅ | Delete task |

**Query Parameters** for `GET /tasks`: `page`, `limit`, `status`, `priority`, `search`, `sortBy`, `order`

## RBAC Rules

| Action | USER | ADMIN |
|--------|------|-------|
| View tasks | Own only | All |
| Create task | ✅ | ✅ |
| Update task | Own only | Any |
| Delete task | Own only | Any |

## Project Structure

```
├── backend/
│   ├── prisma/schema.prisma      # Database models
│   ├── src/
│   │   ├── config/               # env, db, swagger
│   │   ├── controllers/          # auth, task business logic
│   │   ├── middleware/           # auth, validate, error, logger, rate limit
│   │   ├── routes/v1/           # versioned API routes
│   │   ├── utils/               # AppError, apiResponse, jwt
│   │   ├── validations/         # Zod schemas
│   │   ├── app.js               # Express setup
│   │   └── server.js            # Entry point
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── context/AuthContext   # JWT state management
│   │   ├── services/            # Axios API client
│   │   ├── pages/               # Login, Register, Dashboard
│   │   └── components/          # ProtectedRoute
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## Security Features

- **Password Hashing** — bcrypt with 12 salt rounds
- **JWT Tokens** — Short-lived access (15m) + long-lived refresh (7d)
- **Token Rotation** — Old refresh tokens are invalidated on refresh
- **Rate Limiting** — 10 auth attempts per 15 minutes per IP
- **Input Validation** — Zod schemas on all endpoints
- **Security Headers** — Helmet.js (XSS, CSRF, clickjacking protection)
- **CORS** — Configured for development and production

## Scalability Note

### Current Architecture

The application follows a modular monolith pattern with clear separation of concerns. Each domain (auth, tasks) is self-contained with its own routes, controllers, and validation — making it straightforward to extract into microservices as the system grows.

### Horizontal Scaling Strategy

1. **Stateless Backend** — JWT-based auth means any server instance can handle any request. Deploy multiple instances behind a load balancer (nginx, AWS ALB) immediately.

2. **Database Scaling** — PostgreSQL supports read replicas for read-heavy workloads. Use connection pooling (PgBouncer) to handle thousands of concurrent connections.

3. **Caching Layer (Redis)** — Add Redis for:
   - Session/token blacklisting (instant logout across all instances)
   - Frequently accessed data caching (user profiles, task counts)
   - Rate limiting in distributed environments (replace in-memory store)

4. **Microservices Migration Path** — The modular structure enables gradual extraction:
   - Auth Service → handles registration, login, token management
   - Task Service → handles CRUD operations
   - API Gateway → routes requests, handles cross-cutting concerns
   - Message Queue (RabbitMQ/Kafka) → async communication between services

5. **Infrastructure** — Production deployment with:
   - Docker + Kubernetes for container orchestration
   - CI/CD pipeline (GitHub Actions) for automated testing and deployment
   - Centralized logging (ELK Stack) and monitoring (Prometheus + Grafana)
   - CDN for frontend static assets

### Performance Optimizations

- Database indexing on frequently queried fields (ownerId, status, email)
- Pagination on all list endpoints (prevents full-table scans)
- Request validation at the edge (rejects bad requests before hitting the DB)
- Connection pooling via Prisma's built-in pool management
