# LearnHub - Online Course Management System

LearnHub is a full-stack learning platform where students discover courses, enroll in them, and track lesson progress. Instructors manage their own courses and lessons and view their enrolled students. Administrators manage users, assign student or instructor roles, assign instructors to courses, and manage platform content.

This repository contains two applications:

- `backend/` - Spring Boot REST API with JWT authentication and MySQL persistence.
- `frontend/` - React single-page application with role-aware routing and Axios API integration.

## What this project demonstrates

- Designing a REST API around users, courses, lessons, enrollments, and progress.
- JWT-based stateless authentication with role-based authorization.
- Three application roles: `STUDENT`, `INSTRUCTOR`, and `ADMIN`.
- Spring Data JPA repositories and service-layer business logic.
- Bean validation and consistent JSON error responses through `@RestControllerAdvice`.
- Constructor injection in controllers and services.
- React Context for authentication state and protected routes.
- Axios request/response interceptors for JWT headers and expired-session handling.
- Responsive dark-mode UI with React Bootstrap and custom CSS.
- Environment-based configuration for database, JWT, CORS, server port, and upload limits.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, React Router 6, Axios, React Bootstrap, Bootstrap 5 |
| Backend | Java 17, Spring Boot 3.3, Spring Web, Spring Security 6, Spring Data JPA, Hibernate |
| Authentication | JWT (`jjwt`), BCrypt password hashing |
| Database | MySQL 8+ |
| Build tools | Maven Wrapper, npm, Create React App |

## Architecture and request flow

```text
Browser
  -> React routes and components
  -> Axios client (`/api`)
  -> CRA development proxy
  -> Spring Boot controllers (`/api/**`)
  -> Services
  -> JPA repositories
  -> MySQL
```

After login, the backend returns a JWT and user details. The frontend stores the token in `localStorage`, adds it as a bearer token on subsequent requests, and redirects to login when the API returns `401 Unauthorized`.

The backend runs `DataInitializer` on startup. It creates demo users and sample courses only when the database contains no users.

## Project structure

```text
OnlineCourseManagement_System/
├── backend/
│   ├── src/main/java/com/coursemanagement/
│   │   ├── config/          # Security and sample-data initialization
│   │   ├── controller/      # REST endpoints
│   │   ├── dto/             # Request and response models
│   │   ├── entity/          # JPA entities
│   │   ├── exception/       # Global API error handling
│   │   ├── repository/      # Spring Data repositories
│   │   ├── security/        # JWT filters and authentication helpers
│   │   └── service/         # Business logic
│   └── src/main/resources/
│       └── application.properties
├── frontend/
│   ├── public/              # Static assets
│   └── src/
│       ├── components/      # Navigation and protected-route components
│       ├── contexts/        # Authentication context
│       ├── pages/           # Home, course, lesson, dashboard, and admin views
│       └── services/        # Axios API services
└── README.md
```

## Prerequisites

Install the following before running the project:

- **JDK 17** (`java -version`)
- **Node.js and npm** (Node.js 18+ is recommended)
- **MySQL Server 8+**
- **Git**, if cloning the project

Maven does not need to be installed separately because the backend includes `mvnw.cmd`.

## Run locally on Windows

Open two PowerShell terminals: one for the backend and one for the frontend.

### 1. Get the code

```powershell
git clone <repository-url>
Set-Location .\OnlineCourseManagement_System
```

If the project is already on your machine, open PowerShell in its directory:

```powershell
Set-Location D:\Bhann\Projects\OnlineCourseManagement_System
```

### 2. Prepare MySQL

Start the MySQL service, then create the database:

```sql
CREATE DATABASE coursemanagement;
```

The application uses these defaults:

| Setting | Default |
| --- | --- |
| Host | `localhost` |
| Port | `3306` |
| Database | `coursemanagement` |
| Username | `root` |
| Backend port | `8081` |

The database name is also created automatically when the configured MySQL user has permission to create databases. Creating it explicitly makes permission and connection errors easier to diagnose.

### 3. Configure backend environment variables

The backend reads configuration from environment variables and provides development defaults. Set the database password in the backend terminal. Change the value to your local MySQL password:

```powershell
Set-Location .\backend
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "your-mysql-password"
$env:DB_NAME = "coursemanagement"
$env:DB_HOST = "localhost"
$env:DB_PORT = "3306"
$env:JWT_SECRET = "replace-with-a-long-local-development-secret"
$env:CORS_ALLOWED_ORIGINS = "http://localhost:3000"
```

Useful optional variables include `SERVER_PORT`, `JWT_EXPIRATION_MS`, `MAX_FILE_SIZE`, `MAX_REQUEST_SIZE`, and `LOG_LEVEL`. Do not commit real passwords or production JWT secrets.

### 4. Start the backend

From `OnlineCourseManagement_System\backend`:

```powershell
.\mvnw.cmd spring-boot:run
```

Wait until Spring Boot reports that it has started. The API is available at:

```text
http://localhost:8081
```

For a clean verification build:

```powershell
.\mvnw.cmd clean test
```

### 5. Install and start the frontend

In a second PowerShell terminal:

```powershell
Set-Location D:\Bhann\Projects\OnlineCourseManagement_System\frontend
npm install
npm start
```

The browser opens the frontend at:

```text
http://localhost:3000
```

The frontend's `package.json` proxies `/api` calls to `http://localhost:8081`, so no frontend API URL change is required for local development.

### 6. Verify the complete flow

1. Open `http://localhost:3000`.
2. Sign in with one of the seeded accounts below.
3. As a student, browse courses, enroll, open lessons, and mark lessons complete.
4. As an instructor, create or edit a course and manage its lessons.
5. As an administrator, open `/admin` to manage users and assign student or instructor roles. Role changes require confirmation.
6. As an administrator, open a course to assign an instructor. Instructors can view the enrolled students for their own courses.

## Seeded demo accounts

These accounts are created only on the first startup against an empty database:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@example.com` | `password123` |
| Instructor | `instructor@example.com` | `password123` |
| Student | `student@example.com` | `password123` |

For a fresh demo database, remove the application data or use a separate database name, then restart the backend. Never use these credentials in a deployed environment.

## REST API overview

All endpoints are prefixed with `/api`.

### Authentication

- `POST /auth/signin` - authenticate and receive a JWT.
- `POST /auth/signup` - register a user.

### Courses

- `GET /courses` - list courses.
- `GET /courses/{id}` - get one course.
- `GET /courses/my-courses` - get courses taught or enrolled in by the current user.
- `GET /courses/available` - list courses available to a student.
- `GET /courses/{id}/students` - list active enrolled students (`ADMIN` or the course's instructor).
- `POST /courses` - create a course (`INSTRUCTOR` or `ADMIN`).
- `PUT /courses/{id}` - update an owned course or any course as `ADMIN`.
- `DELETE /courses/{id}` - delete an owned course or any course as `ADMIN`.
- `POST /courses/{courseId}/enroll` - enroll as a student.
- `POST /courses/{courseId}/unenroll` - unenroll as a student.
- `PUT /admin/courses/{courseId}/instructor` - assign an active instructor to a course (`ADMIN` only); body: `{"instructorId": 2}`.

### Lessons and progress

- `GET /lessons/course/{courseId}` - list lessons in a course.
- `GET /lessons/{id}` - view a lesson; students must be enrolled in its course.
- `POST /lessons/course/{courseId}` - create a lesson (`INSTRUCTOR` or `ADMIN`).
- `PUT /lessons/{id}` - update a lesson (`INSTRUCTOR` or `ADMIN`).
- `DELETE /lessons/{id}` - delete a lesson (`INSTRUCTOR` or `ADMIN`).
- `POST /lessons/{lessonId}/complete` - mark a lesson complete as a student.

### Administration

- `GET /admin/users` - list users (`ADMIN` only).
- `GET /admin/users/role/{role}` - filter users by role (`ADMIN` only).
- `PUT /admin/users/{id}/toggle` - enable or disable a user (`ADMIN` only).
- `PUT /admin/users/{id}/role` - assign `STUDENT` or `INSTRUCTOR` (`ADMIN` only); new accounts default to `STUDENT`. `ADMIN` cannot be assigned through this endpoint.

## Frontend routes

| Route | Access |
| --- | --- |
| `/`, `/login`, `/register`, `/courses` | Public |
| `/dashboard`, `/course/:id`, `/lesson/:id` | Authenticated users |
| `/create-course`, `/edit-course/:id` | Instructor or admin |
| `/course/:courseId/create-lesson`, `/edit-lesson/:id` | Instructor or admin |
| `/admin` | Admin only |

## Build and test

Backend:

```powershell
Set-Location .\backend
.\mvnw.cmd clean test
.\mvnw.cmd package
```

Frontend:

```powershell
Set-Location ..\frontend
npm test -- --watchAll=false
npm run build
```

The frontend production output is written to `frontend\build`.

## Troubleshooting

### Backend cannot connect to MySQL

- Confirm MySQL is running and listening on port `3306`.
- Check `DB_USERNAME` and `DB_PASSWORD` in the same terminal used to start Maven.
- Confirm the `coursemanagement` database exists.
- Check that the MySQL user can connect from `localhost`.

### Frontend shows network errors

- Confirm the backend is running on port `8081`.
- Open the browser at `http://localhost:3000`, not the backend port.
- Check that the frontend `proxy` value remains `http://localhost:8081`.

### Demo accounts are missing

`DataInitializer` skips seeding when at least one user already exists. Use a new database name for a clean demo environment, or remove the existing application data deliberately.

### Port already in use

Change `SERVER_PORT` for the backend and update the frontend `proxy` in `frontend/package.json` to match. Restart both processes.

## Interview preparation guide

### Explain the architecture in 60 seconds

“LearnHub is a React and Spring Boot application. React uses protected routes and an authentication context, while Axios attaches a JWT to API requests. Spring Security validates the JWT and enforces roles at both the endpoint and ownership level. Controllers delegate to services, services use Spring Data JPA repositories, and MySQL stores users, courses, lessons, enrollments, and progress.”

### Topics to be ready to discuss

1. **Authentication vs authorization** - authentication creates the JWT; authorization checks roles and resource ownership.
2. **JWT lifecycle** - sign-in, client storage, bearer-token transmission, expiry, and logout on `401`.
3. **Role-based access control** - `@PreAuthorize` protects endpoints, while service/controller checks protect instructor ownership.
4. **JPA relationships** - explain how courses relate to instructors and lessons, and how enrollment/progress are modeled.
5. **Validation and errors** - request DTO validation is converted into structured `400` responses by the global handler.
6. **Frontend state** - `AuthContext` owns the current user/session and `ProtectedRoute` controls navigation.
7. **Security improvements** - use environment secrets, restrict CORS by environment, avoid storing tokens in `localStorage` for high-risk deployments, and add refresh-token rotation or secure cookies.
8. **Testing improvements** - add controller/service tests, repository tests, authentication tests, and an end-to-end student enrollment flow.
9. **Scalability improvements** - add pagination, indexes, query projections, caching for read-heavy course lists, and centralized observability.

### Suggested demo sequence

1. Log in as a student and enroll in “Java Programming Fundamentals”.
2. Open a lesson and mark it complete.
3. Log in as an instructor and create a course with lessons, then view its enrolled students.
4. Log in as an administrator, promote a student to instructor (confirm the change), assign an instructor to a course, and toggle a user's active status.
5. Show the browser network request and explain the JWT header and API response.

## Production considerations

Before deploying, replace development defaults and review the following:

- Store database credentials and JWT secrets in a secret manager.
- Restrict CORS to known frontend origins.
- Use HTTPS and secure, http-only cookies or another carefully designed token strategy.
- Set a production JPA migration strategy instead of relying on `ddl-auto=update`.
- Add automated tests, API documentation, monitoring, rate limiting, and backups.
- Configure a production frontend server to serve the SPA fallback for client-side routes.
