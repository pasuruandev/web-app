/**
 * Origin of the Elysia API (`apps/api`), which serves Better Auth under
 * `/api/auth/*`. Inlined at build time, so set `NEXT_PUBLIC_API_URL` before
 * `next build` in production.
 */
export const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3011"
