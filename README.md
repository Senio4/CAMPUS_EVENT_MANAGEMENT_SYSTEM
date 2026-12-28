# CSPC Campus Event Management System

A web app for running campus events at Camarines Sur Polytechnic Colleges. Organizers post events, students register and receive a personal QR code, organizers record attendance, instructors check the attendance of their sections, and admins manage users.

**Team:** Abinal, Joland G. · Cornelio, Kenneth Jay M. · Talania, Jayson V.

## Live URL

https://campus-event-management-system-e1vy.onrender.com

The free host sleeps after 15 idle minutes. The first visit after that takes about a minute.

## What it does and who uses it

| Role | Main tasks |
|---|---|
| Student | Create an account, browse events, register, download a QR code, see attendance |
| Organizer | Create, post, start, complete and cancel events; record attendance; download CSV |
| Instructor | See students and attendance for the sections they handle; download CSV |
| Admin | See the dashboard, change user roles, view user profiles, manage events |

See the [user guide](docs/deployment/user-guide.md).

## Technology

Node.js 22, Express, EJS, MySQL (`mysql2`), `express-session` with `express-mysql-session`, `bcryptjs`, `multer`, `qrcode`, plain CSS, Vitest and Supertest.

## Setup from a clean clone

You need [Git](https://git-scm.com/), [Node.js 22](https://nodejs.org/) and a running MySQL 8 or MariaDB server (XAMPP works).

1. Clone and enter the folder.
   ```bash
   git clone https://github.com/Senio4/CAMPUS_EVENT_MANAGEMENT_SYSTEM.git
   cd CAMPUS_EVENT_MANAGEMENT_SYSTEM
   ```
2. Install the packages.
   ```bash
   npm ci
   ```
3. Open a MySQL shell as an administrator (`mysql -u root -p`) and run the lines below. Replace `choose-a-password` with your own.
   ```sql
   CREATE DATABASE campus_system;
   CREATE DATABASE campus_test;
   CREATE USER 'campus_app'@'localhost' IDENTIFIED BY 'choose-a-password';
   GRANT ALL ON campus_system.* TO 'campus_app'@'localhost';
   GRANT ALL ON campus_test.* TO 'campus_app'@'localhost';
   ```
4. Create your settings file. On Windows Command Prompt use `copy` instead of `cp`.
   ```bash
   cp .env.example .env
   ```
5. Generate a session secret.
   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```
6. Edit `.env`: set `DB_PASSWORD` to the password from step 3 and `SESSION_SECRET` to the output of step 5.
7. Create the tables.
   ```bash
   mysql -u campus_app -p campus_system -e "source db/schema.sql"
   ```
8. Optional, local only: add demo accounts and events. The command prints the demo logins. It works only on an empty database.
   ```bash
   npm run seed
   ```
9. Start the app and open http://localhost:3000.
   ```bash
   npm start
   ```

## Environment variables

| Variable | Purpose | Local example | Production |
|---|---|---|---|
| `NODE_ENV` | Turns on secure cookies in production | `development` | `production` |
| `PORT` | Port to listen on | `3000` | Leave unset; Render sets it |
| `DB_HOST` | Database host | `localhost` | From the database provider |
| `DB_PORT` | Database port | `3306` | From the database provider |
| `DB_USER` | Database user | `campus_app` | From the database provider |
| `DB_PASSWORD` | Database password | your own | Host settings only |
| `DB_NAME` | Database name | `campus_system` | From the database provider |
| `DB_SSL` | Use TLS for the database | `false` | `true` if the provider requires TLS |
| `SESSION_SECRET` | Signs session cookies | generated | Host settings only |
| `TZ` | Time zone for event status | `Asia/Manila` | `Asia/Manila` |

Never commit `.env` or `.env.test`.

## Database

The tables are `users`, `events` and `registrations`, defined in [db/schema.sql](db/schema.sql). The app creates a fourth table, `sessions`, when it starts. Details are in [docs/schema.md](docs/schema.md).

## Routes

| Method and path | Who | Purpose |
|---|---|---|
| GET `/` | Anyone | List and search events |
| GET `/campus-map` | Anyone | Campus map |
| GET `/events/:id` | Anyone | Event details (drafts: owner and admin only) |
| GET `/health` | Anyone | Returns `{"status":"ok"}` |
| GET, POST `/login` | Anyone | Log in |
| GET, POST `/register` | Anyone | Create a student account |
| GET, POST `/logout` | Anyone | Log out |
| GET `/qr/:token.png` | Holder of the token | QR image |
| GET, POST `/events/:id/register` | Logged in; students only can register | Register for an event |
| GET `/my-registrations` | Logged in | Registrations and QR codes |
| GET `/profile` | Logged in | Profile |
| POST `/profile/avatar`, `/profile/avatar/remove` | Logged in | Change or remove picture |
| GET `/organizer/events`, `/organizer/events/new` | Organizer, admin | Event list and new event form |
| POST `/organizer/events` | Organizer, admin | Create an event |
| GET, POST `/organizer/events/:id` | Owner, admin | Edit an event |
| POST `/organizer/events/:id/{post,start,complete,cancel,delete}` | Owner, admin | Change status or delete |
| GET `/organizer/events/:id/attendance`, `/export.csv` under the event | Owner, admin | Attendance and CSV |
| POST `/organizer/events/:id/scan`, `/present/:regId` | Owner, admin | Mark present |
| GET `/instructor`, `/instructor/students`, `/instructor/students/:id` | Instructor | Dashboard and own students |
| GET `/instructor/events/:id`, `/instructor/events/:id/export.csv` | Instructor | Section attendance and CSV |
| GET `/admin`, `/admin/users`, `/admin/users/:id` | Admin | Dashboard and users |
| POST `/admin/users/:id/role` | Admin | Change a role |

## Testing

1. Copy `.env.test.example` to `.env.test`.
2. Set `DB_USER=campus_app`, `DB_PASSWORD` to your local password, and `SESSION_SECRET` to any test text.
3. Run the tests. They **erase and rebuild** the database named in `.env.test`.
   ```bash
   npm test
   ```

## Deployment

| Item | Value |
|---|---|
| Host | Render web service, free plan, Singapore region |
| Branch | `main`; every commit deploys automatically |
| Build command | `npm ci` |
| Start command | `npm start` |
| Settings | All variables above except `PORT`, under **Environment** |

**First deploy:** create the database, apply `db/schema.sql` to it once, enter the variables, then deploy. Register each privileged person through the site, then promote them in the production database:

```sql
UPDATE users SET role='admin' WHERE email='...';
UPDATE users SET role='organizer' WHERE email='...';
UPDATE users SET role='instructor', section='BSIT-A' WHERE email='...';
```

**Applying a schema change:** `db/schema.sql` only creates tables that are missing. To change an existing table, back up first, write the `ALTER TABLE` statement to a new file such as `db/migrations/001_description.sql`, run it against production, then deploy the code.

**Reading logs:** Render dashboard → the service → **Logs**. Deploy history is under **Events**.

**Rolling back:** open the service's **Deploys** page, click **Rollback** beside the last good deploy, and confirm. This turns auto-deploy off. Turn it on again under **Settings** after the fix. A rollback does not undo database changes. See [Render rollbacks](https://render.com/docs/rollbacks).

## Known issues

| ID | Issue |
|---|---|
| DEF-009 | An event can be saved with text that is not a date |
| DEF-010 | A wrong banner file type shows a server error instead of a message |
| DEF-011 | An invalid event status value causes a server error |
| DEF-012 | Opening `/logout` from a link logs you out |
| — | Uploaded banners and profile pictures are lost on redeploy, restart or sleep on the free host |
| — | There is no password change or reset, and no account deletion |
| — | Staff sign up as students, with an ID number, before an admin changes their role |
| — | `/health` does not check the database |
| — | `tests/lab.js` still expects SQLite and is retired; use `npm test` |

The full history is in the [defect log](docs/testing/defect-log.md).

## AI-use disclosure

The group used Claude (Anthropic). The defect log records Claude as finding and retesting defects. Claude also diagnosed a failed Render deploy, fixed the registration form and removed demo passwords from the login page, added two tests, took the screenshots, and drafted these documents. The group is responsible for reviewing all of it.

## Licence

MIT. See [LICENSE](LICENSE).
