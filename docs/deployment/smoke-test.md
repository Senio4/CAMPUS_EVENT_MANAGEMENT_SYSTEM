# Smoke test on the live site (step 8)

Status: **not yet run.** Run it after the fixes are deployed. Use invented data only.

Tester: ______  Date and time: ______  Commit: ______

## Terminal checks (paste the real output)

```bash
curl -i https://campus-event-management-system-e1vy.onrender.com/health
curl -i https://campus-event-management-system-e1vy.onrender.com/organizer/events
```

HTTP/1.1 200 OK
Date: Mon, 28 Dec 2026 06:27:19 GMT
Content-Type: application/json; charset=utf-8
Transfer-Encoding: chunked
Connection: keep-alive
cf-cache-status: DYNAMIC
etag: W/"f-VaSQ4oDUiZblZNAEkkN+sX+q3Sg"
rndr-id: 7913de11-849c-4df0
Server: cloudflare
Set-Cookie: campus.sid=s%3AH4ZrSjvtxaTU6qgZjfYI8eI0d-ZwWOlU.bawxr6Gu9Zf4gt%2FHWqHWmJFIUkbxChV1aGtdzprg5nE; Path=/; Expires=Mon, 28 Dec 2026 10:27:19 GMT; HttpOnly; Secure; SameSite=Lax
vary: Accept-Encoding
x-powered-by: Express
x-render-origin-server: Render
CF-RAY: a70e7f9ed84f73ef-MNL
alt-svc: h3=":443"; ma=86400

{"status":"ok"}HTTP/1.1 302 Found
Date: Mon, 28 Dec 2026 06:27:19 GMT
Content-Type: text/plain; charset=utf-8
Transfer-Encoding: chunked
Connection: keep-alive
cf-cache-status: DYNAMIC
location: /login
rndr-id: a6843390-0dcc-4509
Server: cloudflare
Set-Cookie: campus.sid=s%3AsrtW_TyXKLZUhP_K2p_PA_0JCJYlaxTp.JWXPiVW1xJChFyTJL5YBExZUpy0zav6l9sSMCBVP1%2BQ; Path=/; Expires=Mon, 28 Dec 2026 10:27:19 GMT; HttpOnly; Secure; SameSite=Lax
vary: Accept
vary: Accept-Encoding
x-powered-by: Express

## Browser checks

| # | Check                                      | Expected                      | Result                               | Screenshot                         |
|---|---                                         |---                            |---                                   |--                                  |
| 1 | Register a fresh student account           | Account created               |Account created                       |![alt text](image.png)              |
| 2 | Log in as that student                     | Events page                   |Events page                           |![alt text](image-1.png)            |
| 3 | Register for an event                      | QR code appears               |QR code appears                       |![alt text](image-2.png)            |
| 4 | As organizer, mark that student present    | Student sees "Marked present" |Student sees "Marked present"         |![alt text](image-3.png)            |
| 5 | Log out, then open `/my-registrations`     | Login page                    |Login page                            |![alt text](image-4.png)            |
