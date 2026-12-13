# Pasuruan Dev - Web App

Monorepo for the Pasuruan Dev platform, managed with Turborepo, Bun, and Go.

<img width="1320" height="770" alt="image" src="https://github.com/user-attachments/assets/28133563-31f8-4561-944f-a348da6902aa" />

## Features 📝

- **Landing Page** — Public homepage showcasing community profile, programs, and upcoming events.
- **Membership** — Member registration, authentication, and profile management.
- **Event and Ticketing** — Event discovery, registration, and digital ticket management.
- **Payment Gateway Integration** — Automated online payment processing and verification for paid events.
- **Portal Admin** — Dedicated dashboard for managing users, events, transactions, and access levels.

## Contributors 👨🏻‍💻

| Name | Email | LinkedIn |
| --- | --- | --- |
| Rahmat Ramadhan Putra | rahmatrdn.dev@gmail.com | https://www.linkedin.com/in/rahmatrdn/ |

## Services ⚡️

| Service / Package | Path | Tech Stack | Port | Description |
| --- | --- | --- | --- | --- |
| **Web** | `apps/web` | Next.js, React, Tailwind CSS | `3010` | Main public web application |
| **API** | `apps/api` | Elysia, Bun, Drizzle ORM, Better Auth | `3011` | Backend API server & authentication |
| **Portal Admin** | `apps/portal-admin-go` | Laravel for Go, Inertia.js, React, Tailwind CSS | `8000` | Admin management portal |

## Prerequisites

Make sure the following tools are installed and available on your machine before setting up the project:

- **Bun** (`1.4.3` or later)
- **Node.js** (`^22.18.0`, `^24.11.0`, or `>= 26.0.0`, required for `apps/portal-admin-go` frontend tooling)
- **Go** (`1.27` or later, required for `apps/portal-admin-go`)
- **MySQL** (running locally on port `3306`, or accessible via network)
- **Laravel CLI** (`laravel`) — optional; `apps/portal-admin-go` commands can also be run via `go run . <command>`

## Setup Guide

### 1. Install Dependencies

Install JavaScript/TypeScript workspace dependencies from the repository root:

```bash
bun install
```

Download Go module dependencies for `apps/portal-admin-go`:

```bash
cd apps/portal-admin-go
go mod download
cd ../..
```

### 2. Start MySQL & Create Database

Make sure your MySQL server is running, then create a database named `pasdev_db`:

```sql
CREATE DATABASE IF NOT EXISTS pasdev_db;
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` in each service and update the values for your local environment:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
cp apps/portal-admin-go/.env.example apps/portal-admin-go/.env
```

Key settings to verify in each `.env`:

- **`apps/api/.env`**
  - Set `DATABASE_URL` to point to `pasdev_db` (e.g., `mysql://root:root@localhost:3306/pasdev_db`).
  - Set `BETTER_AUTH_SECRET` (generate with `openssl rand -base64 32`).
  - Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` if testing Google OAuth sign-in.
- **`apps/web/.env`**
  - Verify `NEXT_PUBLIC_API_URL=http://localhost:3011` and `NEXT_PUBLIC_SITE_URL=http://localhost:3010`.
- **`apps/portal-admin-go/.env`**
  - Set `DATABASE_URL` to point to `pasdev_db` (e.g., `mysql://root:root@tcp(localhost:3306)/pasdev_db?parseTime=true`).
  - Verify `APP_URL=http://localhost:8000` and `WEB_URL=http://localhost:3010`.
  - Generate the application key:

    ```bash
    cd apps/portal-admin-go
    go run . key:generate
    # or: laravel key:generate
    cd ../..
    ```

### 4. Run Database Migrations

Run the Drizzle migrations for `apps/api`:

```bash
cd apps/api
bun run db:migrate
cd ../..
```

> **Note:** The core `pasdev_db` database schema is managed by `apps/api` (Drizzle ORM).

### 5. Run the Project

Start all apps in development mode from the repository root:

```bash
bun run dev
```

Once running, the services are available at:

- **Web:** http://localhost:3010
- **API:** http://localhost:3011
- **Portal Admin:** http://localhost:8000

## Other Useful Commands

Run from the repository root:

```bash
bun run build      # Build all apps and packages
bun run lint       # Run linters across the workspace
bun run format     # Format code across the workspace
bun run typecheck  # Run TypeScript type checking
```

For `apps/portal-admin-go` (run inside `apps/portal-admin-go`):

```bash
go test ./...          # Run Go tests
go vet ./...           # Run Go static analysis
gofmt -w .             # Format Go code
bun run types:check    # Run TypeScript type checking
bun run check          # Lint & format frontend (use check:fix to auto-fix)
```

## Open Source Resources 🔥

This project utilizes the following open-source starter kits:

- [laravel-go-react-starter-kit](https://github.com/rahmatrdn/laravel-go-react-starter-kit) — Used as the foundation for `apps/portal-admin-go`
- [elysia-backend-starter-kit](https://github.com/rahmatrdn/elysia-backend-starter-kit) — Used as the foundation for `apps/api`


## Contributors

Thanks to everyone who helps make Pasuruan.dev better!

<p align="left">
  <a href="https://github.com/pasuruandev/web-app/graphs/contributors">
    <img src="https://contrib.rocks/image?repo=pasuruandev/web-app" />
  </a>
</p>
