# TURNOVER NOTE: CSPC Campus Event Management System

Written 2026-12-28.

## 1. Accounts

| Account | Holder | How to transfer |
|---|---|---|
| GitHub repository `Senio4/CAMPUS_EVENT_MANAGEMENT_SYSTEM` | Joland Abinal | GitHub → repository **Settings** → **Transfer ownership**, or add the new group as collaborators |
| Render workspace (web service) | Kenneth Cornelio | Invite the new owner to the workspace, or have them create a service from the repository and copy the variables |
| Database: TiDB Cloud (Singapore, `ap-southeast-1`), database `campus_system` | Jayson Talania | Invite the new owner in the TiDB Cloud console, or back up and restore into their own database |
| Domain | None; Render's `onrender.com` address is used | No transfer needed |

## 2. Secrets

Secrets live only in Render → the service → **Environment**, and in each developer's local `.env`.

**Rotate `SESSION_SECRET`** (everyone has to log in again):
1. Run `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.
2. Paste the result into `SESSION_SECRET` on Render and save.
3. Redeploy, then log in to check.

**Rotate the database password:**
1. Change the password in the TiDB Cloud console.
2. Update `DB_PASSWORD` on Render and redeploy.
3. Check that the home page and login work.

## 3. When it fails: check in this order

1. **Host status:** https://status.render.com and TiDB Cloud's status page.
2. **Logs:** Render → **Logs** and **Events**.
3. **`/health`:** open `https://campus-event-management-system-e1vy.onrender.com/health`. Wait a minute if the site was asleep. It does not test the database.
4. **Database:** open the home page. A server error with `/health` working usually means a database problem. Check `DB_*` on Render and the cluster in TiDB Cloud.

| Message in the log | Meaning |
|---|---|
| `no open ports detected` although the app says it is running | Seen once on 2026-12-28; redeploying the same commit worked |
| `ECONNREFUSED`, `ETIMEDOUT` | Wrong `DB_HOST` or `DB_PORT`, or the database blocks Render |
| `ER_ACCESS_DENIED_ERROR` | Wrong `DB_USER` or `DB_PASSWORD` |
| `ER_NO_SUCH_TABLE` | `db/schema.sql` was not applied |

## 4. Backups

In Windows PowerShell with XAMPP. Replace `HOST` and `USER` with the values on Render. It asks for the password. Do not use the site while it runs.

```powershell
& "C:\xampp\mysql\bin\mysqldump.exe" -h HOST -P 4000 -u USER -p --ssl --skip-lock-tables --no-tablespaces --result-file="$HOME\Documents\backup.sql" campus_system
```

Restore into a local test database:

```powershell
& "C:\xampp\mysql\bin\mysql.exe" -u root -p -e "CREATE DATABASE IF NOT EXISTS restore_test"
& "C:\xampp\mysql\bin\mysql.exe" -u root -p restore_test -e "source $HOME/Documents/backup.sql"
```

Keep backups outside the repository, because they contain personal data.

Production database: backed up on 2026-12-28 by Kenneth Cornelio, kept in a personal device. Restored into local restore_test: 4 users, matching the live database.

## 5. Known issues

See [Known issues in the README](../../README.md#known-issues).

## 6. Next steps

1. Move uploaded banners and pictures to storage that survives redeploys.
2. Add password change and reset.