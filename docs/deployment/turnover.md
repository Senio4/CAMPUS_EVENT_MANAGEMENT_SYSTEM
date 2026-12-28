# TURNOVER NOTE: CSPC Campus Event Management System

Written 2026-12-28. Fill in every item in [brackets].

## 1. Accounts

| Account | Holder | How to transfer |
|---|---|---|
| GitHub repository `Senio4/CAMPUS_EVENT_MANAGEMENT_SYSTEM` | [name] | GitHub → repository **Settings** → **Transfer ownership**, or add the new group as collaborators |
| Render workspace (web service) | [name] | Invite the new owner to the workspace, or have them create a service from the repository and copy the variables |
| Database: [provider] | [name] | Invite the new owner in the provider's console, or back up and restore into their own database |
| Domain | None; Render's `onrender.com` address is used | — |

## 2. Secrets

Secrets live only in Render → the service → **Environment**, and in each developer's local `.env`.

**Rotate `SESSION_SECRET`** (everyone has to log in again):
1. Run `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.
2. Paste the result into `SESSION_SECRET` on Render and save.
3. Redeploy, then log in to check.

**Rotate the database password:**
1. Change the password in the database provider's console.
2. Update `DB_PASSWORD` on Render and redeploy.
3. Check that the home page and login work.

## 3. When it fails: check in this order

1. **Host status:** https://status.render.com and the database provider's status page.
2. **Logs:** Render → **Logs** and **Events**.
3. **`/health`:** open `https://campus-event-management-system-e1vy.onrender.com/health`. Wait a minute if the site was asleep. It does not test the database.
4. **Database:** open the home page. A server error with `/health` working usually means a database problem. Check `DB_*` and the provider's network settings.

| Message in the log | Meaning |
|---|---|
| `no open ports detected` although the app says it is running | Seen once on 2026-12-28; redeploying the same commit worked |
| `ECONNREFUSED`, `ETIMEDOUT` | Wrong `DB_HOST` or `DB_PORT`, or the database blocks Render |
| `ER_ACCESS_DENIED_ERROR` | Wrong `DB_USER` or `DB_PASSWORD` |
| `ER_NO_SUCH_TABLE` | `db/schema.sql` was not applied |

## 4. Backups

Run from the repository folder. It asks for the password. Add `--ssl` (MariaDB client) or `--ssl-mode=REQUIRED` (MySQL client) if the provider requires TLS.

```bash
mysqldump -h HOST -P PORT -u USER -p --single-transaction --no-tablespaces DB_NAME > backup-YYYY-MM-DD.sql
```

Restore into an empty database:

```bash
mysql -h HOST -P PORT -u USER -p DB_NAME -e "source backup-YYYY-MM-DD.sql"
```

Keep backups in [private location], never in the repository, because they contain personal data.

Last restore test: 2026-12-28, on a local copy with invented data (passed). **The production database has not been backed up or restore-tested yet.** [date when done]

## 5. Known issues

See [Known issues in the README](../../README.md#known-issues).

## 6. Next steps

1. Move uploaded banners and pictures to storage that survives redeploys.
2. Add password change and reset.
3. Fix DEF-009 to DEF-011 (input checks on the event form).
