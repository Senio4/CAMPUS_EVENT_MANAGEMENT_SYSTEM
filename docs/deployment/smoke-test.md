# Smoke test on the live site (step 8)

Status: **Passed.** All checks used invented data.

Tester: Kenneth Cornelio  Date and time: 2026-12-28, about 2:27–2:46 PM (Asia/Manila)  Commit: `ba584e3`

## Terminal checks

```bash
curl -i https://campus-event-management-system-e1vy.onrender.com/health
curl -i https://campus-event-management-system-e1vy.onrender.com/organizer/events
```

Output (session cookie values removed):

```text
HTTP/1.1 200 OK
Date: Mon, 28 Dec 2026 06:27:19 GMT
Content-Type: application/json; charset=utf-8
Set-Cookie: campus.sid=[removed]; Path=/; HttpOnly; Secure; SameSite=Lax
x-render-origin-server: Render

{"status":"ok"}

HTTP/1.1 302 Found
Date: Mon, 28 Dec 2026 06:27:19 GMT
location: /login
Set-Cookie: campus.sid=[removed]; Path=/; HttpOnly; Secure; SameSite=Lax
```

## Browser checks

| # | Check | Expected | Result | Screenshot |
|---|---|---|---|---|
| 1 | Register a fresh student account | Account created | Pass: account created | ![Account created message](image.png) |
| 2 | Log in as that student | Events page | Pass: events page | ![Events page as student](image-1.png) |
| 3 | Register for an event | QR code appears | Pass: QR code appears | ![QR code](image-2.png) |
| 4 | As organizer, mark that student present | Student sees "Marked present" | Pass: student sees "Marked present" | ![Marked present](image-3.png) |
| 5 | Log out, then open `/my-registrations` | Login page | Pass: redirected to login | ![Login page](image-4.png) |