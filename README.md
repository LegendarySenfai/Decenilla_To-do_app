# To-Do List

A single-user to-do app with a Google Keep–style feel. Completed tasks stay in the list with a strikethrough, and you can toggle them back at any time. All data goes through a REST API backed by MySQL.

## Stack

- Laravel 13 (REST API under `/api/todos`)
- Inertia.js + React (TypeScript)
- Tailwind CSS, Vite
- MySQL

## Features

- Quick-add with `Enter`, optional short note
- Inline editing of title and note
- Check/uncheck tasks; completed ones remain visible, muted and struck through
- Filters: All (default), Active, Completed
- Remaining/total counter and a Clear Completed button
- Loading states, disabled controls while saving, error banners, empty states
- No authentication, no extra npm packages (native `fetch`, inline SVG icons)

## Local setup

```bash
git clone <your-repo-url> todo-app
cd todo-app
composer install
npm install
cp .env.example .env
php artisan key:generate
```

Create a MySQL database named `todo_app`, then set it in `.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=todo_app
DB_USERNAME=root
DB_PASSWORD=
```

Then:

```bash
php artisan migrate
composer run dev
```

Open http://localhost:8000.

## API

All endpoints accept and return JSON.

| Method | Endpoint               | Description                                     |
| ------ | ---------------------- | ----------------------------------------------- |
| GET    | `/api/todos`           | List all tasks (newest first)                   |
| POST   | `/api/todos`           | Create a task                                   |
| PATCH  | `/api/todos/{id}`      | Update title, description and/or `is_completed` |
| DELETE | `/api/todos/{id}`      | Delete a task                                   |
| DELETE | `/api/todos/completed` | Delete all completed tasks                      |

**Create**

```json
// POST /api/todos
{ "title": "Buy milk", "description": "Two liters" }

// 201 Created
{
  "data": {
    "id": 1,
    "title": "Buy milk",
    "description": "Two liters",
    "is_completed": false,
    "created_at": "2026-11-30T08:00:00.000000Z",
    "updated_at": "2026-11-30T08:00:00.000000Z"
  }
}
```

**Mark as done**

```json
// PATCH /api/todos/1
{ "is_completed": true }
```

**Validation error (422)**

```json
{
    "message": "The title field is required.",
    "errors": { "title": ["The title field is required."] }
}
```

**Clear completed**

```json
// DELETE /api/todos/completed  ->  200
{ "deleted": 3 }
```

## Tests

```bash
php artisan test
```

Feature tests live in `tests/Feature/TodoApiTest.php` and use `RefreshDatabase`. Point `phpunit.xml` at a test database (or SQLite in memory) so they don't wipe your dev data.

## License

MIT
