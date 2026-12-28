# Round 2 critique: CSPC Events Desk

- Repository: https://github.com/Takoyuki-i/appdev_project (commit `f2a2a0d`)
- Live site: https://dazzling-upliftment-production-e5ea9a7c.up.railway.app/
- Checked on: a local copy of the code, 2026-12-28. **Live site: not yet checked.**

## Summary

| ID | Finding | Severity | Status |
|---|---|---|---|
| C-01 | Users cannot see pending or declined requests | Major | Not fixed |
| C-02 | Forms have no CSRF token | Major | Not fixed |
| C-03 | A venue cannot be booked twice in one day | Major | Not fixed |
| C-04 | The reason for declining is not saved | Minor | Not fixed |
| C-05 | No limit on failed logins | Major | Not fixed |
| C-06 | Public calendar does not show event status | Minor | Not fixed |
| C-07 | No confirmation after submitting | Minor | Not fixed |
| C-08 | No password reset | Minor | Not fixed |
| C-09 | Admin list is not ordered by submission time | Minor | Not fixed |
| R2-01 | Every user can see other users' email addresses | Major | New |
| R2-02 | Long input causes a server error | Major | New |
| R2-03 | The server accepts invalid values | Minor | New |
| R2-04 | `npm test` runs no tests | Major | New |
| R2-05 | Account password hashes are in the public repository | Major | New |

## Round 1 items, re-checked

### C-01: Users cannot see pending or declined requests

**Steps**

1. Log in as a user and submit an event proposal.
2. Look at the dashboard.

**Result:** Not fixed. The proposal is not listed. The query shows approved events only (`app.js` line 151).

**Violates:** Users need to track what they submitted (their own test TC-05 and defect DEF-002).

**Severity:** Major

**Recommend:** List all of the user's proposals with a status label.

### C-02: Forms have no CSRF token

**Steps**

1. Log in and open the event proposal form.
2. View the page source and search for `csrf`.

**Result:** Not fixed. No token in the form, and the server checks none. The `SameSite=Lax` cookie lowers the risk but is the only protection.

**Violates:** [OWASP CSRF Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)

**Severity:** Major

**Recommend:** Add a token to every form and check it on every POST.

### C-03: A venue cannot be booked twice in one day

**Steps**

1. Submit a proposal for a venue, 08:00 to 10:00.
2. Submit another for the same venue and date, 13:00 to 15:00.

**Result:** Not fixed. "This venue is already reserved". The conflict check compares dates only (`app.js` line 362).

**Violates:** Correct scheduling: times that do not overlap are not a conflict (their test TC-08).

**Severity:** Major

**Recommend:** Compare start and end times as well as dates.

### C-04: The reason for declining is not saved

**Steps**

1. As admin, decline a proposal and type a reason.
2. Reload and open the Declined list.

**Result:** Not fixed. The reason is gone. The server returns `NULL AS reviewNote`.

**Violates:** The form asks for a reason, so the system should keep it.

**Severity:** Minor

**Recommend:** Add a column for the reason, save it, and show it to the submitter.

### C-05: No limit on failed logins

**Steps**

1. Enter a wrong password 20 times for your own test account.
2. Enter the right password.

**Result:** Not fixed. All attempts are accepted and the right password still logs in.

**Violates:** [OWASP Authentication, login throttling](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)

**Severity:** Major

**Recommend:** Slow down or temporarily block repeated failures.

### C-06: Public calendar does not show event status

**Steps**

1. Log out and open the homepage.
2. Click an event in the calendar.

**Result:** Not fixed. No status label, and clicking shows no details.

**Violates:** Visitors should see event status (their test TC-03 and defect DEF-001).

**Severity:** Minor

**Recommend:** Add a status label and a small details view.

### C-07: No confirmation after submitting

**Steps**

1. Submit a valid proposal.

**Result:** Not fixed. The dashboard opens with no message, and the pending proposal is not listed either.

**Violates:** [WCAG 2.2, 4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)

**Severity:** Minor

**Recommend:** Show a message such as "Proposal submitted. Waiting for review."

### C-08: No password reset

**Steps**

1. Open the login page and look for a reset link.

**Result:** Not fixed. There is none. Their README lists it as a known issue.

**Violates:** [OWASP Forgot Password](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html)

**Severity:** Minor

**Recommend:** Add a reset with a single-use, expiring link.

### C-09: Admin list is not ordered by submission time

**Steps**

1. Submit a proposal dated next month, then one dated next week.
2. Log in as admin and open Pending.

**Result:** Not fixed. The list sorts by event date (`public/js/admin.js` line 87).

**Violates:** The reviewer should be able to see which request came first.

**Severity:** Minor

**Recommend:** Let the admin choose to sort by date submitted.

## New findings

### R2-01: Every user can see other users' email addresses

**Steps**

1. Register any new account.
2. Open **Submit an Event Proposal**.
3. Open the **Co-head** list.

**Result:** Every other account's full name and email is listed. Anyone can register, so anyone can collect them.

**Violates:** [OWASP Authorization, least privilege](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html); data privacy

**Severity:** Major

**Recommend:** Show names only, or find a co-head by typing an exact email.

### R2-02: Long input causes a server error

**Steps**

1. Register with a first name of 80 characters. (The form may limit typing; raise or remove `maxlength` in DevTools.)
2. Or submit a proposal with an event name of 300 characters.

**Result:** Server error (500). For the event, the message mentions the database table.

**Violates:** [OWASP Input Validation](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html); [OWASP Error Handling](https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html)

**Severity:** Major

**Recommend:** Check lengths on the server and return a clear message.

### R2-03: The server accepts invalid values

**Steps**

1. In DevTools, change the email field to `type="text"`, then register with `abc`.
2. Register with the password `aaaaaaaa`.
3. Submit a proposal dated 2020-01-01.

**Result:** All three are accepted.

**Violates:** [OWASP Input Validation](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html)

**Severity:** Minor

**Recommend:** Validate email format, password strength and past dates on the server.

### R2-04: `npm test` runs no tests

**Steps**

1. Clone the repository.
2. Run `npm ci`, then `npm test`.

**Result:** "No test files found, exiting with code 1".

**Violates:** The automated testing requirement; README section 9 says there is a suite to run.

**Severity:** Major

**Recommend:** Restore the test files to `main` and keep them passing.

### R2-05: Account password hashes are in the public repository

**Steps**

1. Open `database/event_managementdb.sql` on GitHub.
2. Find `INSERT INTO` for the `admin` and `accounts` tables.

**Result:** The admin number, an account email and password hashes are public. I did not try to crack or use them.

**Violates:** [OWASP Secrets Management](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)

**Severity:** Major

**Recommend:** Keep only the table structure in the file, and change any live password that matches.
