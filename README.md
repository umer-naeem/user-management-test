# User Management — CodeIgniter 4 + React

A small but complete user management app built for the As Development S.A.S. developer test.

| Part | Stack | Folder |
|------|-------|--------|
| REST API | CodeIgniter 4.7 · PHP 8.2+ · MySQL 8 | [`backend/`](backend) |
| Web app | React 19 · TypeScript · Vite · TanStack Query · React Hook Form + Zod | [`frontend/`](frontend) |
| Database dump | SQL dump of the seeded database | [`docs/`](docs) |

**API base URL the frontend expects:** `http://localhost:8080` (set with `VITE_API_URL` in `frontend/.env`).

---

## Requirements

- PHP **8.2+** (CodeIgniter 4.7 itself requires 8.2) with the `intl`, `mbstring` and `mysqli` extensions (`sqlite3` too if you want to run the tests)
- Composer 2
- MySQL 8 or MariaDB 10.6+ (MAMP, XAMPP, Docker or a native install)
- Node.js **20+** and npm

## 1. Database

Create an empty database:

```sql
CREATE DATABASE user_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

You then either run the **migrations + seeder** (step 2) or import the **SQL dump** instead:

```bash
mysql -u root -p < docs/user_management.sql
```

## 2. Backend (CodeIgniter 4)

```bash
cd backend
composer install
cp .env.example .env        # then set your DB host, port, user and password
php spark migrate           # creates the users table
php spark db:seed UserSeeder # inserts 12 sample users
php spark serve --port 8080 # http://localhost:8080
```

All configuration (DB credentials, base URL, allowed CORS origins) lives in `.env`. Nothing secret is committed.

| `.env` key | Purpose | Example |
|---|---|---|
| `database.default.*` | MySQL connection | MAMP: `127.0.0.1`, port `8889` |
| `app.baseURL` | Used for the `Location` header on create | `http://localhost:8080/` |
| `CORS_ALLOWED_ORIGINS` | Comma-separated origins allowed to call the API | `http://localhost:5173` |

### Run the tests

```bash
cd backend
composer test               # or: vendor/bin/phpunit --testdox
```

The feature tests use an **in-memory SQLite** database (CodeIgniter's `tests` group). Each test migrates and seeds it fresh, so they don't need MySQL and never touch your data.

## 3. Frontend (React + Vite)

```bash
cd frontend
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:8080
npm run dev                 # http://localhost:5173
```

Other scripts: `npm test` (Vitest), `npm run typecheck`, `npm run lint`, `npm run build`.

---

## API reference

All responses are JSON. Request bodies are JSON (`Content-Type: application/json`). Form-encoded bodies are accepted too, for curl and Postman.

| Method | Path | Success | Errors |
|--------|------|---------|--------|
| `GET` | `/users` | `200` `{ "data": User[] }` | — |
| `GET` | `/users/{id}` | `200` `{ "data": User }` | `404` |
| `POST` | `/users` | `201` `{ "data": User }` + `Location` header | `422` |
| `PUT` | `/users/{id}` | `200` `{ "data": User }` | `404`, `422` |
| `DELETE` | `/users/{id}` | `204` (empty body) | `404` |

**User fields**

| Field | Rules |
|---|---|
| `first_name`, `last_name` | required, max 100 characters |
| `email` | required, valid format, **unique** (trimmed and lower-cased before saving) |
| `gender` | required, one of `male`, `female`, `other` |
| `telephone` | optional; digits, spaces, `-`, `()` and a leading `+`, 7–30 characters; empty → `null` |
| `age` | required, whole number from 1 to 120 |

**Error shapes**

```jsonc
// 422 Unprocessable Content
{ "message": "The given data was invalid.", "errors": { "email": "This email is already registered." } }

// 404 Not Found
{ "message": "User 42 not found." }
```

Example:

```bash
curl -X POST http://localhost:8080/users \
  -H 'Content-Type: application/json' \
  -d '{"first_name":"Laura","last_name":"Pérez","email":"laura@example.com","gender":"female","age":34}'
```

---

## Project structure

```
backend/app/
├── Config/Routes.php                 REST routes, grouped under the CORS filter
├── Config/Cors.php                   Allowed origins read from .env
├── Config/Services.php               Dependency wiring: userService() gets the model + validator injected
├── Controllers/UserController.php    Thin HTTP adapter: request → service → JSON + status code
├── Services/UserService.php          Business logic (no HTTP objects; reusable from CLI/cron)
├── Validation/UserRules.php          The single list of fields, rules and messages
├── Models/UserModel.php              Persistence via Model + Query Builder
├── Exceptions/                       Domain exceptions (validation failed, not found)
└── Database/
    ├── Migrations/…CreateUsersTable  Table, unique email index, name index
    └── Seeds/UserSeeder.php          12 sample users
backend/tests/feature/UsersApiTest.php  10 API integration tests

frontend/src/
├── api/client.ts                     Typed fetch wrapper, ApiError (status + field errors), AbortSignal
├── api/users.ts                      USER endpoints
├── hooks/useUsers.ts                 TanStack Query hooks + cache updates after mutations
├── types/user.ts                     Shared types
├── components/ui/                    Reusable: Button, Modal (<dialog>), ModalActions, ConfirmDialog, FormField, Alert, Spinner, EmptyState, Toast
├── utils/format.ts                   Shared helpers (fullName, capitalise)
└── features/users/
    ├── UsersPage.tsx                 Page: loading / error / empty / table states, dialogs
    ├── UserTable.tsx                 Table + loading skeleton (stacks into cards on mobile)
    ├── UserForm.tsx                  Create/edit form, client validation, maps server 422 to fields
    ├── UserFormModal.tsx             Picks create or update and wires the form to the API
    ├── userSchema.ts                 Zod schema that mirrors the server rules
    └── UserForm.test.tsx             Form tests (Vitest + Testing Library)
```

## Decisions & assumptions

- **PHP version.** The test asks for CodeIgniter 4.7.x on PHP 8.1+. CodeIgniter 4.7 itself requires PHP **8.2** or newer (`codeigniter4/framework` declares `"php": "^8.2"`), so 8.2 is the real minimum. Developed and tested on PHP 8.5.
- **Table name.** The spec says "USER table". I named it `users`, following CodeIgniter and SQL plural conventions. The entity and API resource are still "user".
- **`gender`** is stored as `VARCHAR` and checked with an `in_list` rule (`male`, `female`, `other`) instead of a MySQL `ENUM`. Adding an option is then a code change, not an `ALTER TABLE`, and the migration also runs on SQLite for tests.
- **`age`** must be a whole number from 1 to 120. It is stored as `TINYINT UNSIGNED`.
- **`PUT` is a full replacement.** All required fields must be sent; a missing optional `telephone` is saved as `null`. I did not add `PATCH` because the spec didn't ask for it.
- **The email is unique at two levels.** The `is_unique` rule gives a friendly 422. The database unique index is the real guarantee: if two requests race past the rule, the service turns the duplicate-key error into the same 422.
- **404 is checked before 422** on `PUT`, because validating a payload against a record that doesn't exist isn't useful.
- **Code style.** `declare(strict_types=1)`, `final` classes (except the injectable `UserService`), constructor injection through `Config\Services`, and named HTTP status constants. Field lists, messages and repeated UI pieces are each defined once.
- **Layering.** The controller stays thin. Validation rules live in one class, and `UserService` holds the logic without touching HTTP, so a future Spark command or cron job can reuse it.
- **Server state on the frontend** is handled by TanStack Query: caching, refreshing after create/edit/delete, and cancelling superseded requests. UI state (which dialog is open) stays local in components. No global store is needed.
- **Client validation mirrors the server rules** for fast feedback, but the server is the source of truth: its 422 errors appear under the matching field.
- **No authentication.** It is out of scope for the test. With it, I would use CodeIgniter Shield session auth in an `HttpOnly` cookie, plus the CSRF filter.
