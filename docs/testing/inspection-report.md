# Source Code Inspection Report

| Field | Value |
|---|---|
| Repository inspected | https://github.com/Takoyuki-i/appdev_project |
| Module(s) | app.js, views/, public/js/admin.js, database/event_managementdb.sql, docs/ |
| Date | 2026-12-28 |
| Duration (minutes) | 1hr |
| Author (their group) | Gabriel Estadilla
                         Karl Barra
                         Vic Anthony Tomas

## Findings

| Finding | Location (file:line) | Checklist item | Severity | Description | Evidence |
|---|---|---|---|---|---|
| IN-01 | app.js:224, 451, 551, 632, 767 | 4 – protected routes | Major | POST routes have no CSRF token check. | No token in routes or view forms; their docs/deployment/audit.txt shows CSRF middleware among removed lines. |
| IN-02 | app.js:313–321 | 5 – errors | Major | A database error during the co-head lookup is shown to the user as its raw message. | `callback(err)` leads to `renderError(coHeadErr.message)`. |
| IN-03 | app.js:22–30 | 5 – errors | Major | One database connection with no reconnect; the app keeps running if the connection fails. | `mysql.createConnection`; the connect callback only logs and returns. |
| IN-04 | app.js:55 | 6 – secrets | Major | A fallback session secret is written in the source and used if SESSION_SECRET is unset. | `'change-this-development-session-secret'` |
| IN-05 | database/event_managementdb.sql:43, 62 | 6 – secrets | Major | Committed dump contains a user and an admin record with password hashes. | INSERT statements for `accounts` and `admin`. |
| IN-06 | app.js:1–16; package.json | 5 – errors (configuration) | Major | The app never loads .env, although the README tells the user to create one. | No dotenv load in app.js; start script is `node app.js`; dotenv is a dev dependency only. |
| IN-07 | app.js:551–574 | 3 – validation | Major | Registration does not check email format or maximum lengths of names and email. | Only presence, password length and match are checked; columns are VARCHAR(50) and VARCHAR(100). |
| IN-08 | app.js:227–306 | 3 – validation | Major | Proposal title length, time format and past dates are not checked on the server. | `eventName` is VARCHAR(100); the form has `maxlength`, the route has no length check. |
| IN-09 | app.js:180–185; views/event_form.ejs:59 | 4 – access to data | Major | Any registered user can see the name and email of every other account. | Co-head list prints `account.email`. |
| IN-10 | app.js:357–365 | 10 – traceability | Major | Venue conflict check compares dates only, so non-overlapping times on the same day are rejected. | The query has no startTime or endTime condition. Matches their DEF-003 (TC-08). |
| IN-11 | app.js:85–122 | 10 – traceability | Major | Public event data carries no event status, which their test case TC-03 expects. | No status field in `/api/events`; their DEF-001. |
| IN-12 | app.js:458, 470–475, 507–526 | 7 / 10 | Major | The admin's decision note is accepted but never saved. | UPDATE sets only approvalStatus; later reads return `NULL AS reviewNote`. |
| IN-13 | package.json (test script); repository root | 9, 10 – tests | Major | No automated test files, so no requirement or AI-assisted section is covered by a test. | `"test": "vitest run"` but no `*.test.js` files. README:212–214 discloses AI use. |
| IN-14 | app.js:398, 481 | 5 – errors | Minor | Error messages tell users about database tables and columns. | "Check that your events table matches…" |
| IN-15 | app.js:224–407, 632–764 | 8 – function size | Minor | The proposal and login handlers do many jobs and do not fit on one screen. | About 184 and 133 lines. |
| IN-16 | database/event_managementdb.sql:93–111; package.json | 7 – dead code | Minor | Unused table, column and package. | `eventorganizer`, `events.organizers` and `bcrypt` are not used by app.js. |

## Checklist coverage

| # | Item | Result |
|---|---|---|
| 1 | Parameterised SQL | No defect found |
| 2 | Escaped output | No defect found: no `<%-` in views; admin.js passes event text through `safe()` |
| 3 | Server-side validation | IN-07, IN-08 |
| 4 | Role and ownership checks | IN-01, IN-09. Admin routes check for an admin session |
| 5 | Error handling | IN-02, IN-03, IN-06, IN-14 |
| 6 | Secrets in source or history | IN-04, IN-05. History was not inspected directly |
| 7 | Names and dead code | IN-12, IN-16 |
| 8 | Function size | IN-15 |
| 9 | AI sections identified and tested | IN-13 |
| 10 | Requirement traceability | IN-10 to IN-13. Checked only against docs/testing/test-cases.md |

## Summary
Critical 0 · Major 13 · Minor 3 · Trivial 0

**Recommendation:** Accept after fixes