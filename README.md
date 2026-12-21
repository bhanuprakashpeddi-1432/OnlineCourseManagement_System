# LearnHub

LearnHub is an online course management system built with React 18 and Spring Boot 3.3. Visitors can search the catalog before signing in. Students enroll and track progress, instructors publish lessons, and administrators manage accounts and course assignments.

**[Watch the student walkthrough](docs/demo.mp4)** · [Run the demo](#run-the-demo) · [Screenshots](#screenshots) · [MySQL setup](#use-mysql) · [API reference](#api-reference)

![LearnHub home page with a walking book, topic filters and illustrated course covers](docs/home.png)

## Run the demo

Use JDK 17 or 21, Maven 3.9+, Node.js 22 and npm. Open two terminals at the repository root. The first launch downloads dependencies.

**1. Start the API** in the first terminal.

```sh
cd backend
mvn -Pdemo clean spring-boot:run "-Dspring-boot.run.profiles=demo"
```

The Maven profile includes H2. The Spring profile starts a localhost-only API on port 8081 and loads six courses into memory. Restarting the API resets all demo changes. No MySQL installation is needed.

**2. Start the web app** in the second terminal.

```sh
cd frontend
npm ci
npm start
```

Open [localhost:3000](http://localhost:3000). The development server forwards requests under `/api` to port 8081.

**3. Choose an account.** All three demo accounts use `password123`. These credentials are for local demonstrations only.

| Role | Email | Try it |
| --- | --- | --- |
| Student | student@example.com | Search for Java, enroll and complete a lesson |
| Instructor | instructor@example.com | Add a lesson to a course and review the roster |
| Administrator | admin@example.com | Review accounts, change a role or assign an instructor |

### Reproduce the recording

1. Search for **Java** and open **View Details** on *Java Programming Fundamentals*.
2. Sign in as the student. LearnHub returns you to the selected course.
3. Choose **Enroll in Course**. The lesson titles unlock and the **View** buttons appear.
4. Open *Introduction to Java*, choose **Mark as Complete**, then open **Dashboard**.
5. Confirm **33%** progress for one of three lessons. Reopen the lesson to check its completed state.

The [silent MP4](docs/demo.mp4) runs for 26.5 seconds. If your repository viewer does not play video inline, download the file to watch it.

## Screenshots

These screens were captured from the running app using the demo database.

| Sign in | Course outline before enrollment |
| --- | --- |
| ![Sign-in form alongside the book mascot](docs/login.png) | ![Java syllabus showing locked lessons](docs/course.png) |
| **Lesson reader** | **Student dashboard** |
| ![Introduction to Java and completion control](docs/lesson.png) | ![One enrolled course at 33 percent completion](docs/dashboard.png) |
| **Instructor dashboard** | **Administration** |
| ![Instructor courses and enrollment totals](docs/instructor.png) | ![Administrator account and role controls](docs/admin.png) |

<details>
<summary>Mobile catalog at 390 × 844</summary>

<img src="docs/mobile.png" width="390" alt="Single-column course catalog on a phone">

</details>

## How it works

- **Catalog** — Search matches titles, descriptions, instructor names and topics. Popularity uses active enrollment counts. The newest sort uses descending course IDs. [Cover.js](frontend/src/components/Cover.js) assigns topics and illustrations from title keywords. Unmatched titles appear under Other.
- **Access** — React Router handles navigation. [AuthContext](frontend/src/contexts/AuthContext.js) restores the session and [Axios](frontend/src/services/api.js) attaches the bearer token. Spring Security checks permissions on the server. New registrations start as students.
- **Progress** — Students can see lesson titles before enrollment. The API withholds lesson content and video links until enrollment. Completion is stored per student and lesson.
- **Storage** — Spring Data JPA maps users, courses, lessons, enrollments and progress to MySQL or the temporary H2 demo database.
- **Design** — [studio.css](frontend/src/studio.css) styles the responsive catalog and shared screens. [Illustrations](frontend/src/prints.png) and [Inter](frontend/Inter-LICENSE.txt) are served locally.

## Use MySQL

The default profile uses MySQL 8+. It does not create demo users or courses. Existing database records remain available. Configure the environment of the process that runs Maven. Spring Boot does not automatically load a local `.env` file here.

| Environment variable | Purpose |
| --- | --- |
| `DB_HOST`, `DB_PORT`, `DB_NAME` | Default to `localhost`, `3306` and `coursemanagement` |
| `DB_USERNAME`, `DB_PASSWORD` | Set credentials for a dedicated database user |
| `JWT_SECRET` | Set a private, randomly generated signing secret of at least 32 bytes |
| `JWT_EXPIRATION_MS` | Token lifetime, default 86400000 milliseconds |
| `SERVER_PORT` | API port, default 8081 |
| `CORS_ALLOWED_ORIGINS` | Comma-separated frontend origins, default `http://localhost:3000` |

Create the database and grant the application user access to its schema. Hibernate uses schema updates on startup. From `backend/`, run `mvn clean spring-boot:run` without the demo flags.

For a new installation, register your own account first. A database administrator can provision the first administrator by substituting the verified account email in the following statement and running it against the intended database.

```sql
UPDATE users SET role = 'ADMIN'
WHERE email = 'your-verified-account@example.com' AND role = 'STUDENT';
```

Sign out and sign back in. Use the admin dashboard to promote a second registered account to instructor. Sign in as that instructor to create the first course.

## API reference

Paths below are relative to `/api`. The public catalog and authentication endpoints accept anonymous requests. Send `Authorization: Bearer <token>` for protected routes.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/public/courses` | Active listings with instructor names and counts |
| POST | `/auth/signup`, `/auth/signin` | Register or obtain a token |
| GET | `/courses`, `/courses/{id}`, `/courses/my-courses` | Browse, inspect or retrieve personal courses |
| POST | `/courses/{id}/enroll`, `/courses/{id}/unenroll` | Change enrollment |
| POST | `/courses`, `/lessons/course/{courseId}` | Create a course or lesson |
| PUT, DELETE | `/courses/{id}`, `/lessons/{id}` | Edit or remove content |
| GET | `/courses/{id}/students` | Read the course roster |
| GET | `/lessons/course/{courseId}`, `/lessons/{id}` | Read the syllabus or a lesson |
| POST | `/lessons/{id}/complete` | Save completion |
| GET | `/admin/users` | List accounts |
| PUT | `/admin/users/{id}/role`, `/admin/users/{id}/toggle` | Change role or access |
| PUT | `/admin/courses/{id}/instructor` | Assign an instructor |

## Build and troubleshoot

| Symptom or task | Action |
| --- | --- |
| Check the API | Open [the public catalog JSON](http://localhost:8081/api/public/courses). A fresh demo returns six listings. |
| Catalog fails to load | Check both servers. If you change the API port, update the proxy in [package.json](frontend/package.json) and restart npm. |
| H2 driver missing | Start with both demo flags shown above. |
| Empty catalog on MySQL | Create a course with an instructor account or switch to the demo profile. |
| Build the frontend | Run `npm run build` in `frontend/`. Serve `build/` with an SPA fallback to `index.html` and proxy `/api` to Spring Boot. |
| Package the API | Run `mvn clean package` in `backend/`. The executable JAR is written to `target/`. |

Before deploying, replace all development defaults in [application.properties](backend/src/main/resources/application.properties), restrict allowed origins, configure TLS and use reviewed database migrations. Keep the demo profile disabled.
