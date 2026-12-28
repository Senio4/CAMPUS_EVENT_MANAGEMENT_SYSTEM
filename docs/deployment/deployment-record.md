# Deployment record

## Host check (step 6)

| Check | Answer |
|---|---|
| Instructor approved the host | [yes/no, date] |
| Free use lasts until Week 18 | [confirm]. Render allows 750 free instance hours per month |
| Managed MySQL the host can reach | TiDB Cloud, [plan] |
| Sign-up without a credit card | [confirm] |
| Sleeps when idle | Yes, after 15 minutes; waking takes about a minute |
| Readable logs | Yes, Render **Logs** |
| Automatic HTTPS | Yes, `onrender.com` address |

## DEPLOYMENT 1 (failed)

| Item | Value |
|---|---|
| Date | 2026-12-28, 1:14 PM (Asia/Manila) |
| By | Kenneth Cornelio |
| Commit | `f759f00` (main) |
| Target | Render / CAMPUS_EVENT_MANAGEMENT_SYSTEM |
| Result | Failed: no open port detected, although the app logged port 10000 |

## DEPLOYMENT 2 (live)

| Item | Value |
|---|---|
| Date | 2026-12-28, 1:35 PM (Asia/Manila) |
| By | Kenneth Cornelio |
| Commit | `f759f00` (main) |
| Target | Render / CAMPUS_EVENT_MANAGEMENT_SYSTEM |
| Changes | MySQL conversion and portability work |
| Schema | [applied db/schema.sql? confirm] |
| Smoke | Not yet run on the live site; see [smoke-test.md](smoke-test.md) |
| Rollback | Render → **Deploys** → **Rollback** beside the last good deploy |

## DEPLOYMENT 3 (live)

| Item | Value |
|---|---|
| Date | 2026-12-28, 2:10 PM (Asia/Manila) |
| By | Kenneth Cornelio |
| Commit | `ba584e3` (main) |
| Target | Render / CAMPUS_EVENT_MANAGEMENT_SYSTEM |
| Changes | DEF-013 registration form; DEF-014 demo passwords removed; documents |
| Schema | None |
| Smoke | /health ___ · login ___ · main task ___ · privileged action ___ · logout redirect ___ |
| Rollback | Render → **Deploys** → **Rollback** beside deployment 2 (this brings back DEF-013 and DEF-014) |