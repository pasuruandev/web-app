import "server-only"

import { createAuthClient } from "better-auth/client"
import { inferAdditionalFields } from "better-auth/client/plugins"

import { apiUrl } from "@/lib/api-url"

/**
 * Server-side access to Better Auth. The auth backend (database, Google
 * sign-in, sessions) is the Elysia API (`apps/api`); nothing in this app
 * touches the database or holds the auth secret. This file only asks the API
 * who the request belongs to, forwarding the request's cookies.
 *
 * The browser calls the API directly for sign-in and sign-out
 * (`lib/auth-client.ts`). The API's session cookie is shared with this app
 * (`COOKIE_DOMAIN` in production), so the request that reaches this server
 * carries it and is forwarded as is.
 */
const apiAuth = createAuthClient({
  baseURL: apiUrl,
  plugins: [
    // `user.additionalFields` of the API's Better Auth config.
    inferAdditionalFields({
      user: {
        isOnboard: { type: "boolean" },
        isMentor: { type: "boolean" },
      },
    }),
  ],
})

/**
 * The session for the given request headers, or `null` when there is none
 * (no cookie, expired, or the API could not be reached: fails closed).
 * Equivalent to `auth.api.getSession({ headers })` in Better Auth's Next.js
 * guide, answered by the Elysia API.
 */
export async function getSession({ headers }: { headers: Headers }) {
  const cookie = headers.get("cookie")
  if (!cookie) return null

  try {
    const { data, error } = await apiAuth.getSession({
      fetchOptions: { headers: { cookie } },
    })
    if (error) {
      console.error(`[auth] get-session failed: HTTP ${error.status}`)
      return null
    }
    return data
  } catch (error) {
    console.error("[auth] get-session failed:", error)
    return null
  }
}
