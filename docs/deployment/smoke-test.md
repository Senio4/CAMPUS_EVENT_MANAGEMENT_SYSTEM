# Smoke test on the live site (step 8)

Status: **not yet run.** Run it after the fixes are deployed. Use invented data only.

Tester: ______  Date and time: ______  Commit: ______

## Terminal checks (paste the real output)

```bash
curl -i https://campus-event-management-system-e1vy.onrender.com/health
curl -i https://campus-event-management-system-e1vy.onrender.com/organizer/events
```

Expected: `200` with `{"status":"ok"}`, then `302` with `Location: /login`.

```text
(paste output here)
```

## Browser checks

| # | Check | Expected | Result | Screenshot |
|---|---|---|---|---|
| 1 | Register a fresh student account | Account created | | |
| 2 | Log in as that student | Events page | | |
| 3 | Register for an event | QR code appears | | |
| 4 | As organizer, mark that student present | Student sees "Marked present" | | |
| 5 | Log out, then open `/my-registrations` | Login page | | |
