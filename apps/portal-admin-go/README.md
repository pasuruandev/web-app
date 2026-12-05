# Fullstack Laravel Go + Inertia React Starter Kit

A full-stack starter kit built with **Laravel for Go** (`go.laravel.com`), **Inertia.js v3**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **shadcn/ui**.

<img width="1626" height="953" alt="image" src="https://github.com/user-attachments/assets/59a3b918-f6e8-4410-ac0d-8333cdcd380e" />


## Features

- **Authentication**: Session-based login, registration, logout, forgot/reset password, and change password flows.
- **Dashboard**: Protected dashboard layout with shared auth state and dynamic navigation.
- **User Management**: Full CRUD (`Index`, `Create`, `Show`, `Edit`, `Destroy`) for managing users.
- **User Access Levels**: Role/access level management with per-level sidebar menu permissions.
- **Dynamic Sidebar Menus**: CRUD management, menu reordering, and access-level-filtered navigation shared via Inertia props.
- **Clean Architecture**: Clean separation between HTTP/Inertia handlers, business logic use cases, and SQL repositories.
- **Modern UI**: Built with React 19, TypeScript, Tailwind CSS v4, and shadcn/ui components.
- **Background & CLI Tooling**: Database migrations, seeders, factories, queue worker, scheduled commands, and HTTP feature tests.

## Prerequisites

- **Go** `1.27+`
- **Node.js** `22.18+` (or `24.11+` / `>= 26.0.0`) & **npm**
- **SQLite** (default database driver, you can replace it with your prefered database (Sqlite, Postgres, MySql/MariaDB) driver by editing `bootstrap/app.go`)
- **Laravel CLI** (`laravel`) — optional; you can also run commands via `go run . <command>`

## Installation

1. **Install backend & frontend dependencies**

   ```bash
   go mod download
   npm install
   ```

2. **Configure environment**

   Copy `.env.example` to `.env`:

   ```bash
   cp .env.example .env
   ```

   This project is configured with the **SQLite** driver in `bootstrap/app.go`. Update `DATABASE_URL` in `.env` to use SQLite:

   ```env
   DATABASE_URL=sqlite:storage/database.sqlite
   ```

   Generate `APP_KEY` in `.env`:

   ```bash
   laravel key:generate
   # or: go run . key:generate
   ```

3. **Run database migrations**

   ```bash
   laravel migrate
   # or: go run . migrate
   ```

   Seed the database:

   ```bash
   laravel db:seed
   # or: go run . db:seed
   ```

4. **Start development servers**

   ```bash
   laravel dev
   ```

   This starts the Go HTTP server (via Air), background queue worker, and Vite dev server concurrently. The app will be available at `http://localhost:8000`.

## Architecture

The project separates backend domain logic from HTTP/Inertia delivery and frontend views:

```text
├── bootstrap/
│   └── app.go             # Application options, auth, routing, middleware & drivers
├── commands/              # Console commands and scheduled tasks
├── database/
│   ├── factories/         # Model factories
│   ├── migrations/        # Go database migrations
│   ├── schema/            # Schema snapshots
│   └── seeders/           # Database seeders
├── events/ & listeners/   # Application events and listeners
├── handlers/              # HTTP/Inertia request handlers
├── jobs/                  # Queued background jobs
├── models/                # Database models
├── repositories/
│   └── sql/               # SQL repository implementations
├── resources/js/
│   ├── components/        # Reusable UI components (shadcn/ui)
│   ├── layouts/           # Shared page layouts
│   ├── lib/               # Frontend utilities
│   ├── pages/             # Inertia React pages (Auth, Dashboard, Users, etc.)
│   └── types/             # TypeScript definitions
├── routes/                # Web, API, and broadcast channel routes
├── services/              # Application services
├── tests/
│   └── feature/           # Feature & integration tests
└── usecases/              # Application business logic / use cases
```

### Request Flow

1. **Routing & Middleware** (`routes/`, `bootstrap/app.go`): Incoming requests pass through session, auth, and Inertia middleware.
2. **Handlers** (`handlers/`): Validate input, invoke use cases, and return Inertia responses or redirects.
3. **Use Cases & Repositories** (`usecases/`, `repositories/sql/`): Encapsulate business rules and database queries decoupled from HTTP.
4. **Frontend** (`resources/js/`): Inertia renders React pages with typed props and shared layout state.

## Common Commands

| Task | Command |
| :--- | :--- |
| Run tests | `go test ./...` |
| Vet Go | `go vet ./...` |
| Format Go | `gofmt -w .` |
| Typecheck frontend | `npm run types:check` |
| Lint & format frontend | `npm run check` / `npm run check:fix` |
| Build frontend assets | `npm run build` (or `npm run build:ssr` for SSR) |
