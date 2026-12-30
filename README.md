# SANDAI Contact Backend

TypeScript API for Contact Admin and Contact Web.

## Run

```bash
npm install
npm run dev
```

API base: [http://localhost:4000](http://localhost:4000)

## Admin login

Use the admin email and password set for this environment with `POST /api/auth/login`, then send `Authorization: Bearer <token>` for admin APIs. Share those credentials with the client separately.

## Swagger docs

Interactive API docs (Try it out):

- UI: [http://localhost:4000/docs](http://localhost:4000/docs)
- OpenAPI JSON: [http://localhost:4000/docs/json](http://localhost:4000/docs/json)

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Health check |
| GET/PUT | `/api/company` | Company settings |
| GET/POST | `/api/departments` | Departments |
| PUT/DELETE | `/api/departments/:id` | Update / delete department |
| GET/POST | `/api/employees` | Employees |
| GET/PUT/DELETE | `/api/employees/:id` | Employee by id |
| POST | `/api/upload` | Image upload (`multipart/form-data`) |
| GET | `/api/public/cards/:slug` | Public namecard payload |
| GET | `/api/public/cards/:slug/vcard` | Download vCard |

Static files (logo / uploads) are served from `/public`.

## Data

Persisted in `data/store.json`. Uploads go to `public/uploads/`.
