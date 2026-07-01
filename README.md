# Task Manager — Full Stack Assignment

A scalable REST API with JWT authentication, role-based access control (RBAC), and Task CRUD operations, along with a React frontend to interact with it.

## Tech Stack

- **Backend:** Node.js, Express, PostgreSQL, Sequelize ORM
- **Frontend:** React (Vite), React Router, Axios
- **Auth:** JWT (access + refresh tokens), bcrypt password hashing
- **Docs:** Swagger / OpenAPI
- **Database:** PostgreSQL (via Docker)

## Features

- User registration & login with hashed passwords
- Role-based access (`user` vs `admin`)
- Task CRUD — users manage their own tasks, admins can view/manage all
- API versioning (`/api/v1`)
- Input validation & centralized error handling
- Rate limiting, Helmet security headers, CORS
- Swagger API documentation
- React frontend: register/login, protected dashboard, task CRUD UI

## Project Structure

```
Task_Manager/
├── backend/          # Express REST API
├── frontend/         # React (Vite) frontend
├── docker-compose.yml  # PostgreSQL container
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- Docker Desktop

### 1. Start the database
```bash
docker compose up -d
```

### 2. Backend setup
```bash
cd backend
npm install
# create a .env file (see .env.example) with your DB and JWT settings
npm run dev
```
Backend runs on `http://localhost:5000`
API docs available at `http://localhost:5000/api-docs`

### 3. Frontend setup
```bash
cd frontend
npm install
# create a .env file with VITE_API_BASE_URL=http://localhost:5000/api/v1
npm run dev
```
Frontend runs on `http://localhost:5173`

## API Overview

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | /api/v1/auth/register | Register new user | Public |
| POST | /api/v1/auth/login | Login, get tokens | Public |
| POST | /api/v1/auth/refresh | Refresh access token | Public |
| GET | /api/v1/auth/me | Get current user | Authenticated |
| GET | /api/v1/tasks | List tasks | Authenticated |
| POST | /api/v1/tasks | Create task | Authenticated |
| PUT | /api/v1/tasks/:id | Update task | Owner/Admin |
| DELETE | /api/v1/tasks/:id | Delete task | Owner/Admin |
| GET | /api/v1/users | List all users | Admin only |

Full interactive documentation: `/api-docs` (Swagger UI)

## Scalability Notes

See [SCALABILITY.md](./SCALABILITY.md)