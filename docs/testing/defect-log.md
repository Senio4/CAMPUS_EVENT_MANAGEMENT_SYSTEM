# Defect log

| ID | Title | Severity | Priority | Status | Assigned |
|---|---|---|---|---|---|
| DEF-015 | Very long input causes a 500 error | Major | P2 | Fixed (72a5b47) | Kenneth |
| DEF-014 | Login page shows demo accounts with their passwords | Critical | P1 | Fixed (ba584e3) | Jayson |
| DEF-013 | Nobody can register through the sign-up form | Critical | P1 | Fixed (ba584e3) | Kenneth |
| DEF-012 | A plain link can log a user out | Minor | P3 | Deferred (not Critical or P1) | Kenneth |
| DEF-011 | Invalid status value causes a 500 error | Minor | P3 |Fixed (72a5b47) | Joland |
| DEF-010 | Wrong banner file type causes a 500 error | Minor | P2 |Fixed (72a5b47) | Joland |
| DEF-009 | Event saved with dates that are not dates | Major | P2 |Fixed (72a5b47) | Joland |
| DEF-008 | Form error messages do not show on the page with the error | Major | P1 | Fixed (0ea9603) | Jayson |
| DEF-007 | Database and session cookie file are committed to the repository | Critical | P1 | Fixed (43b92e9) | Kenneth |
| DEF-006 | Students can register for a draft event | Major | P1 | Fixed (767bb7e) | Jayson |
| DEF-005 | Draft events are visible to students | Major | P1 | Fixed (be5b098) | Jayson |
| DEF-004 | Anyone can sign up as an organizer | Critical | P1 | Fixed (2bd99b4) | Kenneth |
| DEF-003 | HTML file uploaded as a banner is served as a web page | Critical | P1 | Fixed (3c5983f) | Jayson |
| DEF-002 | Script in an account name runs on the organizer scan page | Critical | P1 | Fixed (cc45b1b) | Joland |
| DEF-001 | App on main does not start (syntax errors in config/db.js and routes/auth.js) | Critical | P1 | Fixed (9c09fe3) | Kenneth |

## DEF-001
- Title: App on main does not start (syntax errors in config/db.js and routes/auth.js)
- Found by: Claude (AI), 2026-12-27. Test case: — (code and repository check)
- Build: e3a795e (main), local
- Environment: Node 22, Linux, headless Chromium
- Steps to reproduce: Check out main and run npm start
- Actual: SyntaxError; nothing runs. Branch chore/current-work already has working code
- Expected: npm start runs the server
- Severity: Critical. Priority: P1
- Traces to: all requirements
- File: config/db.js, routes/auth.js
- Evidence: docs/evidence/DEF-001.txt
- Assigned: Kenneth
- Status: Fixed (9c09fe3)
- Retest: 2026-12-27, syntax check passes at 10d0b2b, Claude (AI)

## DEF-002
- Title: Script in an account name runs on the organizer scan page
- Found by: Claude (AI), 2026-12-27. Test case: TC-25
- Build: 10d0b2b, local
- Environment: Node 22, Linux, headless Chromium
- Steps to reproduce: Student account whose first name is &lt;img src=x onerror=window.hacked=1>, registered for the event. Organizer pastes the token on the attendance page and presses Enter
- Actual: Script from the name ran in the organizer browser
- Expected: Name shown as plain text; no script runs
- Severity: Critical. Priority: P1
- Traces to: NFR-Security, TC-25
- File: views/organizer/attendance.ejs
- Evidence: docs/evidence/TC-25.png
- Assigned: Joland
- Status: Fixed (cc45b1b)
- Retest: 2026-12-27, Pass, Claude (AI)

## DEF-003
- Title: HTML file uploaded as a banner is served as a web page
- Found by: Claude (AI), 2026-12-27. Test case: TC-18
- Build: 10d0b2b, local
- Environment: Node 22, Linux, headless Chromium
- Steps to reproduce: Logged in as organizer. Upload x.html declared as image/png
- Actual: Saved as .html and served with status 200
- Expected: Rejected; no .html file served from /uploads
- Severity: Critical. Priority: P1
- Traces to: FR-1, NFR-Security, TC-18
- File: routes/organizer.js
- Evidence: docs/evidence/TC-18.txt
- Assigned: Jayson
- Status: Fixed (3c5983f)
- Retest: 2026-12-27, Pass, Claude (AI)

## DEF-004
- Title: Anyone can sign up as an organizer
- Found by: Claude (AI), 2026-12-27. Test case: TC-21
- Build: 10d0b2b, local
- Environment: Node 22, Linux, headless Chromium
- Steps to reproduce: Not logged in. Register "Fake Organizer" choosing role Organizer
- Actual: role stored: organizer
- Expected: Account is not given the organizer role
- Severity: Critical. Priority: P1
- Traces to: NFR-Security, TC-21
- File: routes/auth.js, views/register.ejs
- Evidence: docs/evidence/TC-21.txt
- Assigned: Kenneth
- Status: Fixed (2bd99b4)
- Retest: 2026-12-27, Pass, Claude (AI)

## DEF-005
- Title: Draft events are visible to students
- Found by: Claude (AI), 2026-12-27. Test case: TC-08
- Build: 10d0b2b, local
- Environment: Node 22, Linux, headless Chromium
- Steps to reproduce: Organizer saved draft "Secret Draft". As student open / and /events/&lt;draft id>
- Actual: listed: true; detail status: 200
- Expected: Not listed; detail page returns 404
- Severity: Major. Priority: P1
- Traces to: FR-2, TC-08
- File: routes/events.js
- Evidence: docs/evidence/TC-08.txt
- Assigned: Jayson
- Status: Fixed (be5b098)
- Retest: 2026-12-27, Pass, Claude (AI)

## DEF-006
- Title: Students can register for a draft event
- Found by: Claude (AI), 2026-12-27. Test case: TC-09
- Build: 10d0b2b, local
- Environment: Node 22, Linux, headless Chromium
- Steps to reproduce: A draft event exists; logged in as student. POST /events/&lt;draft id>/register with name, 2nd Year, A
- Actual: registration rows: 1
- Expected: Refused; no registration row
- Severity: Major. Priority: P1
- Traces to: FR-5, TC-09
- File: routes/events.js
- Evidence: docs/evidence/TC-09.txt
- Assigned: Jayson
- Status: Fixed (767bb7e)
- Retest: 2026-12-27, Pass, Claude (AI)

## DEF-007
- Title: Database and session cookie file are committed to the repository
- Found by: Claude (AI), 2026-12-27. Test case: — (code and repository check)
- Build: 10d0b2b, local
- Environment: Node 22, Linux, headless Chromium
- Steps to reproduce: Run git ls-files
- Actual: cookies.txt and data/campus.db are tracked in Git
- Expected: No database or cookie file tracked
- Severity: Critical. Priority: P1
- Traces to: NFR-Privacy
- File: .gitignore, cookies.txt, data/
- Evidence: docs/evidence/DEF-007.txt
- Assigned: Kenneth
- Status: Fixed (43b92e9)
- Retest: 2026-12-27, Pass (git ls-files shows neither file on merged main), Claude (AI)

## DEF-008
- Title: Form error messages do not show on the page with the error
- Found by: Claude (AI), 2026-12-27. Test case: TC-02, TC-04
- Build: 10d0b2b, local
- Environment: Node 22, Linux, headless Chromium
- Steps to reproduce: Logged in as organizer. Submit the event form with title "ab", then "abc"
- Actual: "ab" saved: false; "abc" saved: true
- Expected: "ab" rejected with "Title is too short." and nothing saved; "abc" saved
- Severity: Major. Priority: P1
- Traces to: FR-1, TC-02, TC-04
- File: app.js
- Evidence: docs/evidence/TC-02.txt
- Assigned: Jayson
- Status: Fixed (0ea9603)
- Retest: 2026-12-27, Pass, Claude (AI)

## DEF-009
- Title: Event saved with dates that are not dates
- Found by: Claude (AI), 2026-12-27. Test case: TC-05
- Build: 10d0b2b, local
- Environment: Node 22, Linux, headless Chromium
- Steps to reproduce: Logged in as organizer. Send starts_at="abc", ends_at="abc"
- Actual: Event saved with start "abc"
- Expected: Rejected; nothing saved
- Severity: Major. Priority: P2
- Traces to: FR-1, TC-05
- File: routes/organizer.js
- Evidence: docs/evidence/TC-05.txt
- Assigned: Joland
- Status: Deferred (not Critical or P1)
- Retest: 2026-12-27, still fails, Claude (AI)

## DEF-010
- Title: Wrong banner file type causes a 500 error
- Found by: Claude (AI), 2026-12-27. Test case: TC-19
- Build: 10d0b2b, local
- Environment: Node 22, Linux, headless Chromium
- Steps to reproduce: Logged in as organizer. Upload notes.txt as the banner
- Actual: status 500
- Expected: No server error (not 500); message about allowed image types
- Severity: Minor. Priority: P2
- Traces to: FR-1, TC-19
- File: routes/organizer.js
- Evidence: docs/evidence/TC-19.txt
- Assigned: Joland
- Status: Deferred (not Critical or P1)
- Retest: 2026-12-27, still fails, Claude (AI)

## DEF-011
- Title: Invalid status value causes a 500 error
- Found by: Claude (AI), 2026-12-27. Test case: TC-20
- Build: 10d0b2b, local
- Environment: Node 22, Linux, headless Chromium
- Steps to reproduce: Logged in as organizer. Send status="abc"
- Actual: status 500
- Expected: Rejected with a message; not a 500
- Severity: Minor. Priority: P3
- Traces to: FR-12, TC-20
- File: routes/organizer.js
- Evidence: docs/evidence/TC-20.txt
- Assigned: Joland
- Status: Deferred (not Critical or P1)
- Retest: 2026-12-27, still fails, Claude (AI)

## DEF-012
- Title: A plain link can log a user out
- Found by: Claude (AI), 2026-12-27. Test case: TC-22
- Build: 10d0b2b, local
- Environment: Node 22, Linux, headless Chromium
- Steps to reproduce: Logged in as student. GET /logout, then open /my-registrations
- Actual: my-registrations: 302
- Expected: Still logged in (200)
- Severity: Minor. Priority: P3
- Traces to: NFR-Security, TC-22
- File: routes/auth.js
- Evidence: docs/evidence/TC-22.txt
- Assigned: Kenneth
- Status: Deferred (not Critical or P1)
- Retest: 2026-12-27, still fails, Claude (AI)

## DEF-013
- Title: Nobody can register through the sign-up form
- Found by: Claude (AI), 2026-12-28
- Build: f759f00
- Environment: Node 22, Linux, headless Chromium
- Steps to reproduce: Open /register, fill every field, click Create account
- Actual: Refused: first name, last name and student ID are missing from the form
- Expected: Student account created
- Severity: Critical. Priority: P1
- File: views/register.ejs
- Assigned: Jayson
- Status: Fixed (ba584e3)
- Retest: 2026-12-28, Pass, local, Claude (AI)

## DEF-014
- Title: Login page shows demo accounts with their passwords
- Found by: Claude (AI), 2026-12-28
- Build: f759f00
- Environment: Node 22, Linux, headless Chromium
- Steps to reproduce: Open /login without logging in
- Actual: Four demo emails and passwords are visible
- Expected: No credentials shown
- Severity: Critical. Priority: P1
- File: views/login.ejs
- Assigned: Jayson
- Status: Fixed (ba584e3)
- Retest: 2026-12-28, Pass, local, Claude (AI)

## DEF-015
- Title: Very long input causes a 500 error
- Found by: Claude (AI), 2026-12-28
- Build: 8f04d75 (main), local
- Environment: Node 22, Linux, MariaDB
- Steps to reproduce: Logged in as organizer. Create an event with a title of 300 characters
- Actual: status 500
- Expected: Rejected with a message; nothing saved
- Severity: Major. Priority: P2
- File: routes/organizer.js, routes/auth.js
- Evidence: tests/routes.test.js, "rejects a title that is too long"
- Assigned: Kenneth
- Status: Fixed (72a5b47)
- Retest: 2026-12-28, Pass, local at e26bea1, Claude (AI)