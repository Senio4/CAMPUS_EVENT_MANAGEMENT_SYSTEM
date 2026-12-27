New-Item -ItemType Directory -Force -Path "docs/testing" | Out-Null
@'
# Mutation Check Report

| # | File / Where | Deliberate Break | Failing Test Caught | Status |
|---|---|---|---|---|
| M1 | `routes/organizer.js` (`validateEvent`) | Changed `d.title.length < 3` to `d.title.length < 1` | `rejects an invalid event POST (title too short)` | Caught & restored |
| M2 | `routes/organizer.js` (`GET /events/:id`) | Changed `event.organizer_id !== req.user.id` to `event.organizer_id === req.user.id` | `organizer can access their own seeded event 1` | Caught & restored |
| M3 | `routes/organizer.js` (middleware) | Replaced `requireRole('organizer', 'admin')` with `(req, res, next) => next()` | `student cannot access organizer dashboard (role refusal 403)` | Caught & restored |

## Screenshots
- **M1:** ![M1 failure](m1.png)
- **M2:** ![M2 failure](m2.png)
- **M3:** ![M3 failure](m3.png)
'@ | Set-Content -Path "docs/testing/mutation-check.md" -Encoding UTF8