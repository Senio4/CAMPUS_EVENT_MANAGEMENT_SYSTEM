# Critique-to-change table

**Source: Round 1 critique.**

| ID | Problem found | Issue | What changed | Evidence |
| --- | --- | --- | --- | --- |
| S-01 | App did not start (DEF-001) | | Fixed syntax errors | [PR #4](https://github.com/Senio4/CAMPUS_EVENT_MANAGEMENT_SYSTEM/pull/4); `npm test` passes |
| S-02 | Script in a name ran on the scan page (DEF-002) | | Result shown as plain text | [PR #5](https://github.com/Senio4/CAMPUS_EVENT_MANAGEMENT_SYSTEM/pull/5); `docs/evidence/TC-25.png` |
| S-03 | HTML file accepted as a banner (DEF-003) | | Saved with an image extension only | [PR #6](https://github.com/Senio4/CAMPUS_EVENT_MANAGEMENT_SYSTEM/pull/6); rechecked |
| S-04 | Anyone could sign up as organizer (DEF-004) | | Public sign-up makes students only | [PR #7](https://github.com/Senio4/CAMPUS_EVENT_MANAGEMENT_SYSTEM/pull/7); rechecked |
| S-05 | Students could see draft events (DEF-005) | | Drafts hidden | [PR #8](https://github.com/Senio4/CAMPUS_EVENT_MANAGEMENT_SYSTEM/pull/8); rechecked |
| S-06 | Students could register for a draft (DEF-006) | | Server refuses it | [PR #9](https://github.com/Senio4/CAMPUS_EVENT_MANAGEMENT_SYSTEM/pull/9); rechecked |
| S-07 | Database and cookie file were committed (DEF-007) | | Removed from tracking; still in history | [PR #11](https://github.com/Senio4/CAMPUS_EVENT_MANAGEMENT_SYSTEM/pull/11); `docs/evidence/DEF-007.txt` |
| S-08 | Form errors did not show (DEF-008) | | Error shows on the same page | [PR #10](https://github.com/Senio4/CAMPUS_EVENT_MANAGEMENT_SYSTEM/pull/10); test "rejects an invalid event POST" |
| S-09 | Text or impossible dates were saved (DEF-009) | | Server checks for a real date | [PR #17](https://github.com/Senio4/CAMPUS_EVENT_MANAGEMENT_SYSTEM/pull/17); test "rejects text instead of dates" |
| S-10 | Wrong banner file type caused a server error (DEF-010) | | Shows a message | [PR #17](https://github.com/Senio4/CAMPUS_EVENT_MANAGEMENT_SYSTEM/pull/17); ![alt text](image.png)|
| S-11 | Unknown event status caused a server error (DEF-011) | | Status is checked | [PR #17](https://github.com/Senio4/CAMPUS_EVENT_MANAGEMENT_SYSTEM/pull/17); test "rejects an unknown status" |
| S-12 | Very long input caused a server error (DEF-015) | | Lengths are checked | [PR #17](https://github.com/Senio4/CAMPUS_EVENT_MANAGEMENT_SYSTEM/pull/17); test "rejects a title that is too long" |
| S-13 | Nobody could register through the form (DEF-013) | | Added the missing fields | [commit ba584e3](https://github.com/Senio4/CAMPUS_EVENT_MANAGEMENT_SYSTEM/commit/ba584e3); test "registration form has every field the server requires" |
| S-14 | Login page showed demo passwords (DEF-014) | | Removed them | [commit ba584e3](https://github.com/Senio4/CAMPUS_EVENT_MANAGEMENT_SYSTEM/commit/ba584e3); test "login page shows no demo passwords" |
| S-15 | A plain link can log a user out (DEF-012) | | Not changed: minor (P3), deferred before the code freeze. It can only log a user out; it exposes no data. | README, Known issues |
| S-16 | No limit on wrong password attempts | | Not changed: needs attempt tracking and testing that do not fit before the freeze. Risk remains. | README, Known issues |
| S-17 | No password reset | | Not changed: a safe reset needs an email service, which the system does not have. | README, Known issues |
| S-18 | Uploaded pictures are lost on restart or redeploy | | Not changed: the free host has no permanent disk, and separate file storage is not set up. | README, Known issues |
