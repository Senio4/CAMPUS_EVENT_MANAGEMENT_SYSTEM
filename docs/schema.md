# Database schema

Source: [db/schema.sql](../db/schema.sql). Retention is the group's proposed rule. The app has no account deletion, so an administrator has to delete rows by hand. Deleting a user also deletes their events and registrations.

## users

| Table.column | Type | Purpose | Required | Retention |
|---|---|---|---|---|
| users.id | INT | Record key | Yes | Until account deletion |
| users.name | VARCHAR(150) | Display name | Yes | Until account deletion |
| users.last_name | VARCHAR(80) | Sorting and reports | No | Until account deletion |
| users.student_id | VARCHAR(20), unique | Identifies a student | Students | Until account deletion |
| users.email | VARCHAR(190), unique | Login identity | Yes | Until account deletion |
| users.password_hash | VARCHAR(100) | bcrypt hash, never the password | Yes | Until account deletion |
| users.role | ENUM | student, organizer, instructor or admin | Yes | Until account deletion |
| users.college | VARCHAR(20) | College code; event eligibility | No | Until account deletion |
| users.program | VARCHAR(150) | Degree program | No | Until account deletion |
| users.department | VARCHAR(150) | College name | No | Until account deletion |
| users.year_level | VARCHAR(30) | Year level | No | Until account deletion |
| users.section | VARCHAR(255) | Student's section, or sections an instructor handles | No | Until account deletion |
| users.organizer_position | VARCHAR(150) | Organizer's title | No | Until account deletion |
| users.organizer_office | VARCHAR(150) | Organizer's office | No | Until account deletion |
| users.avatar_path | VARCHAR(255) | Profile picture location | No | Until removed by the user |
| users.created_at | DATETIME | When the account was made | Automatic | Until account deletion |

## events

| Table.column | Type | Purpose | Required | Retention |
|---|---|---|---|---|
| events.id | INT | Record key | Yes | Until event deletion |
| events.title | VARCHAR(255) | Event name | Yes | Until event deletion |
| events.description | TEXT | Details | Yes | Until event deletion |
| events.banner_path | VARCHAR(255) | Banner location | No | Until replaced or deleted |
| events.venue_key | VARCHAR(50) | Venue on the campus map | Yes | Until event deletion |
| events.venue_detail | VARCHAR(255) | Room or area | No | Until event deletion |
| events.starts_at, events.ends_at | VARCHAR(16) | Local start and end, `YYYY-MM-DD HH:MM` | Yes | Until event deletion |
| events.capacity | INT | Maximum registrations | Yes | Until event deletion |
| events.eligible_colleges | VARCHAR(255) | Allowed college codes; empty means all | No | Until event deletion |
| events.status | ENUM | draft, open, full, ongoing, completed, cancelled | Yes | Until event deletion |
| events.organizer_id | INT → users.id | Owner | Yes | Until event deletion |
| events.created_at | DATETIME | When created | Automatic | Until event deletion |

## registrations

| Table.column | Type | Purpose | Required | Retention |
|---|---|---|---|---|
| registrations.id | INT | Record key | Yes | Until event or account deletion |
| registrations.event_id | INT → events.id | Event | Yes | Same |
| registrations.user_id | INT → users.id | Student; one registration per event | Yes | Same |
| registrations.qr_token | VARCHAR(64), unique | Value inside the QR code | Yes | Same |
| registrations.present | TINYINT | 1 when attendance is recorded | Yes | Same |
| registrations.present_at | DATETIME | When marked present (UTC) | No | Same |
| registrations.reg_name, reg_department, reg_program, reg_year_level, reg_section | VARCHAR | Student details at the time of registration | No | Same |
| registrations.created_at | DATETIME | When registered (UTC) | Automatic | Same |

## sessions (created by the app)

| Table.column | Type | Purpose | Required | Retention |
|---|---|---|---|---|
| sessions.session_id | VARCHAR(128) | Session key | Yes | Until it expires |
| sessions.expires | INT UNSIGNED | Expiry time | Yes | Until it expires |
| sessions.data | MEDIUMTEXT | Logged-in user ID and form token | No | Until it expires (4-hour cookie) |
