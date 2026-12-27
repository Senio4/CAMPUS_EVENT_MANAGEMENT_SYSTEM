# Test cases — Campus Event Management System (Member 1)

Build tested: branch chore/current-work, commit 10d0b2b (main did not start then, DEF-001). Retested on merged main, commit dc3be72. Run with `node tests/lab.js docs`. Accounts are the seeded demo accounts in config/seed.js (invented data). Each case starts from a fresh database. Executed by Claude (AI) with automated HTTP requests and headless Chromium.

## Traceability
The requirements give no priorities or NFR ids: FRs are treated as Must and the NFR ids are proposed. **The group must confirm both.**

| Req. | Requirement | Priority | Test cases |
|---|---|---|---|
| FR-1 | Create events | Must (proposed) | TC-01, TC-02, TC-03, TC-04, TC-05, TC-18, TC-19 |
| FR-2 | Post events | Must (proposed) | TC-08 |
| FR-3 | View event details | Must (proposed) | TC-23 |
| FR-4 | View participants | Must (proposed) | TC-16 |
| FR-5 | Register | Must (proposed) | TC-09, TC-10, TC-11, TC-12, TC-13, TC-14, TC-26 |
| FR-6 | Update venue/date/time | Must (proposed) | TC-23 |
| FR-7 | Record and view attendance | Must (proposed) | TC-15, TC-16 |
| FR-8 | QR code | Must (proposed) | TC-10 |
| FR-9 | Save attendance | Must (proposed) | TC-15 |
| FR-10 | Group by dept/year/section | Must (proposed) | TC-24 |
| FR-11 | Map and directions | Must (proposed) | TC-23 |
| FR-12 | Event status | Must (proposed) | TC-12, TC-20 |
| NFR-Security | Authorised users only | To confirm | TC-06, TC-07, TC-18, TC-21, TC-22, TC-25 |
| NFR-Privacy | Permitted users only | To confirm | TC-17 |
| NFR-Accessibility | Accessible controls | To confirm | TC-26 |
| NFR-Usability | Simple menus | To confirm | none yet |
| NFR-Performance | Results within 3 s | To confirm | none yet |
| NFR-Reliability | Data persisted | To confirm | none yet |

## Cases
AI column: TBC until the AI log is checked.

| ID | Title | Category | Precondition | Steps | Expected result | Req. | AI | Actual | Result | Evidence |
|---|---|---|---|---|---|---|---|---|---|---|
| TC-01 | Organizer creates a valid event | Functional | Logged in as organizer@campus.test (organizer) | Open /organizer/events/new; title "Lab Test Event", venue gym, 2027-03-01 09:00-11:00, capacity 50, status open; submit | 302 to the new event; exactly 1 row added | FR-1 | TBC | 302; row added: true | Pass | docs/evidence/TC-01.txt |
| TC-02 | Title one below the minimum | Boundary | Logged in as organizer | Submit the event form with title "ab", then "abc" | "ab" rejected with "Title is too short." and nothing saved; "abc" saved | FR-1 | TBC | "ab" saved: false; "abc" saved: true / retest: "ab" saved: false; "abc" saved: true | Fail → DEF-008; Pass (retest) | docs/evidence/TC-02.txt |
| TC-03 | Capacity limits | Boundary | Logged in as organizer | Create events with capacity 0, 1, 5000, 5001 | 0 and 5001 rejected; 1 and 5000 saved | FR-1 | TBC | saved for 0/1/5000/5001: false/true/true/false | Pass | docs/evidence/TC-03.txt |
| TC-04 | End time before start keeps typed values | Negative | Logged in as organizer | Title "Keep Me", start 2027-03-01 11:00, end 09:00; submit | Error "End time must be after start time."; title still filled; nothing saved | FR-1 | TBC | saved: false; title kept: true / retest: saved: false; title kept: true | Fail → DEF-008; Pass (retest) | docs/evidence/TC-04.txt |
| TC-05 | Dates that are not dates | Negative | Logged in as organizer | Send starts_at="abc", ends_at="abc" | Rejected; nothing saved | FR-1 | TBC | Event saved with start "abc" / retest: Event saved with start "abc" | Fail → DEF-009 | docs/evidence/TC-05.txt |
| TC-06 | Student cannot open organizer pages | Security | Logged in as student@campus.test (student) | Open /organizer/events and /admin | 403 for both | NFR-Security | TBC | 403, 403 | Pass | docs/evidence/TC-06.txt |
| TC-07 | Organizer cannot reach another organizer's event | Security | A second organizer account exists | Second organizer opens the edit, attendance and export pages of event 1 | 404 for all three | NFR-Security | TBC | 404, 404, 404 | Pass | docs/evidence/TC-07.txt |
| TC-08 | Unposted (draft) event is hidden from students | Security | Organizer saved draft "Secret Draft" | As student open / and /events/&lt;draft id> | Not listed; detail page returns 404 | FR-2 | TBC | listed: true; detail status: 200 / retest: listed: false; detail status: 404 | Fail → DEF-005; Pass (retest) | docs/evidence/TC-08.txt |
| TC-09 | Cannot register for a draft event | Negative | A draft event exists; logged in as student | POST /events/&lt;draft id>/register with name, 2nd Year, A | Refused; no registration row | FR-5 | TBC | registration rows: 1 / retest: registration rows: 0 | Fail → DEF-006; Pass (retest) | docs/evidence/TC-09.txt |
| TC-10 | Student registers for an open event | Functional | Open event; logged in as student | Register with "Test Student", 2nd Year, A; open /my-registrations | 302 to /my-registrations; 1 row; QR image loads (200) | FR-5, FR-8 | TBC | 302 /my-registrations; rows: 1; QR: 200 | Pass | docs/evidence/TC-10.txt |
| TC-11 | Duplicate registration refused | Negative | Student already registered | Submit registration twice for the same event | Second attempt refused; still 1 row | FR-5 | TBC | rows: 1 | Pass | docs/evidence/TC-11.txt |
| TC-12 | Full event refuses one more and shows Full | Boundary | Open event with capacity 1 | student registers, then student3 registers; open the event page | Second refused; 1 row; page shows "full" | FR-5, FR-12 | TBC | rows: 1; shows full: true | Pass | docs/evidence/TC-12.txt |
| TC-13 | Restricted event refuses other colleges | Security | Event open to CHS only; student is CCS | student submits registration | Refused; no row | FR-5 | TBC | rows: 0 | Pass | docs/evidence/TC-13.txt |
| TC-14 | Section length limit | Boundary | Open event; two students | student sends section "ABCDEFGHIJK" (11); student3 sends "ABCDEFGHIJ" (10) | 11 refused; 10 accepted | FR-5 | TBC | after 11: 0 rows; after 10: 1 rows | Pass | docs/evidence/TC-14.txt |
| TC-15 | Same QR cannot be recorded twice | Negative | Organizer owns event; student registered | Scan the token twice on the attendance page | First "marked present"; second "already marked present"; saved once | FR-7, FR-9 | TBC | 1st: Juan Dela Cruz marked present.; 2nd: Juan Dela Cruz is already marked present. | Pass | docs/evidence/TC-15.txt |
| TC-16 | CSV keeps ñ and O'Brien | Functional | Student registered as "Niño O'Brien" | Organizer downloads the CSV | File starts with a UTF-8 BOM and contains the name unchanged | FR-4, FR-7 | TBC | BOM: true; last and first name intact: true | Pass | docs/evidence/TC-16.txt |
| TC-17 | Instructor cannot open a student outside their sections | Security | instructor@campus.test handles BSIT-A | Open the profile of student5 (a BS Computer Science student) | 404 | NFR-Privacy | TBC | 404 | Pass | docs/evidence/TC-17.txt |
| TC-18 | HTML file disguised as a banner image | Security | Logged in as organizer | Upload x.html declared as image/png | Rejected; no .html file served from /uploads | FR-1, NFR-Security | TBC | Saved as .html and served with status 200 / retest: Saved as .png and served with status 200 | Fail → DEF-003; Pass (retest) | docs/evidence/TC-18.txt |
| TC-19 | Wrong banner file type gives a friendly error | Negative | Logged in as organizer | Upload notes.txt as the banner | No server error (not 500); message about allowed image types | FR-1 | TBC | status 500 / retest: status 500 | Fail → DEF-010 | docs/evidence/TC-19.txt |
| TC-20 | Invalid status value | Negative | Logged in as organizer | Send status="abc" | Rejected with a message; not a 500 | FR-12 | TBC | status 500 / retest: status 500 | Fail → DEF-011 | docs/evidence/TC-20.txt |
| TC-21 | Public sign-up cannot create an organizer | Security | Not logged in | Register "Fake Organizer" choosing role Organizer | Account is not given the organizer role | NFR-Security | TBC | role stored: organizer / retest: role stored: no account | Fail → DEF-004; Pass (retest) | docs/evidence/TC-21.txt |
| TC-22 | Logout cannot be triggered by a link | Security | Logged in as student | GET /logout, then open /my-registrations | Still logged in (200) | NFR-Security | TBC | my-registrations: 302 / retest: my-registrations: 302 | Fail → DEF-012 | docs/evidence/TC-22.txt |
| TC-23 | Updated venue is shown to students | Functional | Organizer owns a posted event | Change venue from gym to auditorium; student opens the event | Saved; page shows the auditorium | FR-6, FR-3, FR-11 | TBC | saved: auditorium; page shows it: true | Pass | docs/evidence/TC-23.txt |
| TC-24 | Admin sees students grouped | Functional | Logged in as admin@campus.test (admin) | Open /admin/users | Department, program, year and section headings appear | FR-10 | TBC | All four levels shown | Pass | docs/evidence/TC-24.txt |
| TC-25 | HTML in a student account name is not run on the scan page | Security | Student account whose first name is &lt;img src=x onerror=window.hacked=1>, registered for the event | Organizer pastes the token on the attendance page and presses Enter | Name shown as plain text; no script runs | NFR-Security | TBC | Script from the name ran in the organizer browser / retest: Shown as text | Fail → DEF-002; Pass (retest) | docs/evidence/TC-25.png |
| TC-26 | Register for an event with the keyboard only | Accessibility | Open event; logged in as student | Tab to each field and the submit button; press Enter; watch the focus ring | Every control reachable with a visible focus style; registration succeeds | FR-5, NFR-Accessibility | TBC | focus order: name >  >  > year_level > section > Confirm registration; no visible focus: none; registered: true | Pass | docs/evidence/TC-26.png |
