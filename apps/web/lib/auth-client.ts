import { createAuthClient } from "better-auth/client"

import { apiUrl } from "@/lib/api-url"

/**
 * Browser-side Better Auth client. It calls the Elysia API (`apps/api`)
 * directly, with cookies (`credentials: "include"` is the client's default);
 * there is no auth route in Next.js. The session cookie is set by the API and
 * is shared with this app because both run on `localhost` in development and
 * on one parent domain (the API's `COOKIE_DOMAIN`) in production.
 */
export const authClient = createAuthClient({ baseURL: apiUrl })
