# Panduan & Aturan Pengembangan (AGENTS.md)

Repositori ini adalah monorepo **Pasuruan Dev App** yang dikelola menggunakan **Turborepo** dan **Bun**.

## Aturan Umum Monorepo

- **Manajer Paket & Task Runner:** Gunakan `bun` dari root repositori (`bun install`, `bun run dev`, `bun run build`, `bun run lint`, `bun run format`, `bun run typecheck`).
- **Database Terpusat:** Seluruh service menggunakan database MySQL yang sama (`pasdev_db`). Skema dan migrasi database dikelola sepenuhnya oleh `apps/api` (Drizzle ORM).
- **Konsistensi Kode:** Ikuti pola, penamaan, dan struktur direktori yang sudah ada di masing-masing service. Jangan menambah dependensi atau membuat folder dasar baru tanpa persetujuan.
- **Kualitas & Verifikasi:** Selalu jalankan linter, formatter, dan typecheck yang sesuai dengan service yang diubah sebelum menyelesaikan tugas.

---

## 1. Service: `apps/web` (Web Publik)

- **Tech Stack:** Next.js 16 (App Router), React 19, Tailwind CSS v4, `@workspace/ui`, Better Auth client, `@phosphor-icons/react`.
- **Port Default:** `3010` (`http://localhost:3010`).
- **Struktur Direktori:**
  - `apps/web/app/` — routing & halaman Next.js App Router (tidak menggunakan folder `src/`).
  - `apps/web/components/` — komponen spesifik aplikasi web.
  - `apps/web/lib/` — helper API, autentikasi (`auth.ts`, `auth-client.ts`, `dal.ts`), dan utilitas.
  - `apps/web/hooks/` — custom React hooks.
- **Aturan Pengembangan:**
  - Utamakan menggunakan komponen dari `@workspace/ui` (`packages/ui`) atau komponen yang sudah ada di `apps/web/components/` sebelum membuat komponen baru.
  - Gunakan helper di `apps/web/lib/` untuk komunikasi ke backend API (`NEXT_PUBLIC_API_URL`) dan pengelolaan sesi Better Auth.
  - Pastikan perubahan lolos `bun run lint`, `bun run typecheck`, dan `bun run format` (ESLint, TypeScript, Prettier).

---

## 2. Service: `apps/api` (Backend API & Autentikasi)

- **Tech Stack:** ElysiaJS, Bun, Drizzle ORM (`mysql2`), Better Auth (`@better-auth/drizzle-adapter`), Swagger (`/swagger`), Pino logger.
- **Port Default:** `3011` (`http://localhost:3011`).
- **Arsitektur (Clean Architecture):**
  - `apps/api/src/internal/http/handler/` — definisi endpoint HTTP, validasi request, dan dokumentasi Swagger.
  - `apps/api/src/internal/usecase/` — logika bisnis aplikasi.
  - `apps/api/src/internal/repository/` — akses dan query database via Drizzle ORM.
  - `apps/api/src/internal/entity/` & `apps/api/src/internal/presenter/` — entitas domain dan format response.
  - `apps/api/src/common/`, `apps/api/src/config/`, `apps/api/src/lib/` — middleware (termasuk Better Auth), error handler, logger, dan konfigurasi CORS/auth.
  - `apps/api/src/server.ts` — entry point registrasi plugin dan handler Elysia.
- **Database & Migrasi:**
  - Skema berada di `apps/api/src/db/` (`schema.ts`, `auth-schema.ts`, `profile-schema.ts`).
  - Jalankan `bun run db:generate` dan `bun run db:migrate` (atau `bun run db:all`) dari direktori `apps/api` setiap kali ada perubahan skema.
- **Linting & Formatting:**
  - Service ini menggunakan **Biome**. Jalankan `bun run lint` / `bun run lint:fix` dan `bun run format` di `apps/api`.

---

## 3. Service: `apps/portal-admin` (Portal Admin)

- **Tech Stack:** Laravel 13, PHP 8.3, Blade, Vite, Tailwind CSS v4.
- **Port Default:** `8000` (`http://localhost:8000`).
- **Panduan & Aturan Lengkap:**
  - Untuk seluruh aturan arsitektur, konvensi kode PHP/Laravel, Query Builder, View Blade, dan testing pada service ini, **langsung merujuk ke [`apps/portal-admin/AGENTS.md`](apps/portal-admin/AGENTS.md)**.
- **Catatan Monorepo:**
  - Jangan membuat atau menjalankan migrasi database di `apps/portal-admin` karena skema `pasdev_db` dikelola oleh `apps/api`.

---

## 4. Service: `apps/portal-admin-go` (Portal Admin - Go)

- **Tech Stack:** Laravel for Go (`go.laravel.com`, Go 1.27), Inertia.js v3, React 19, TypeScript, Tailwind CSS v4, shadcn/ui, Vite Plus, MySQL (`mysql`).
- **Port Default:** `8000` (`http://localhost:8000`).
- **Panduan & Aturan Lengkap:**
  - Untuk seluruh aturan arsitektur, konvensi kode Go/Laravel for Go, Inertia React frontend, skill `.agents/skills/`, dan testing pada service ini, **langsung merujuk ke [`apps/portal-admin-go/AGENTS.md`](apps/portal-admin-go/AGENTS.md)**.
- **Struktur & Pola Tambahan:**
  - Selain layout standar Laravel for Go (`bootstrap/app.go`, `routes/`, `handlers/`, `models/`, `services/`, `commands/`, `jobs/`, `events/`, `listeners/`, `database/`, `resources/js/pages/`, `tests/feature/`), service ini juga menggunakan `usecases/` dan `repositories/`.
- **Perintah Pengembangan & Verifikasi (dari direktori `apps/portal-admin-go`):**
  - Dev server: `npm run dev` (menjalankan Air server, queue worker, dan Vite Plus).
  - Go: `go test ./...`, `go vet ./...`, `gofmt -w .`.
  - Frontend: `npm run types:check`, `npm run check` / `npm run check:fix`, `npm run build`.
- **Catatan Monorepo:**
  - Menggunakan database MySQL terpusat `pasdev_db` bersama service lain; skema inti dikelola oleh `apps/api` (Drizzle ORM).

---

## 5. Shared Packages (`packages/`)

- `packages/ui` (`@workspace/ui`) — komponen UI bersama yang dipakai oleh `apps/web`.
- `packages/eslint-config` (`@workspace/eslint-config`) — konfigurasi ESLint bersama.
- `packages/typescript-config` (`@workspace/typescript-config`) — konfigurasi `tsconfig` bersama.
