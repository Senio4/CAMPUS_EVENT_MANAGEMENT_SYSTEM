# Architecture

```mermaid
flowchart LR
  B[Browser] -->|HTTPS request| R[routes]
  R --> M[models]
  M --> D[(MySQL)]
  R --> V[views - EJS]
  V -->|HTML| B
  R -. sessions .-> D
```

`app.js` sets up Express, sessions, the CSRF check and error handling, and `server.js` starts listening. `routes/` reads each request, checks input, and chooses the response. `middleware/` holds the login and role checks. `models/` holds the SQL for users and events; it is the place for queries. `views/` holds the EJS pages, with shared pieces in `views/partials/`, and views never query the database. `config/` holds the database pool, fixed lists such as colleges and venues, and the local demo seed. `utils/` holds small shared functions. `public/` holds CSS, scripts, images and uploads. `db/` holds the schema, `tests/` the automated tests, and `docs/` the written records.
