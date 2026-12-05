import { toNextJsHandler } from "better-auth/next-js"

import { apiUrl } from "@/lib/api-url"

/**
 * Better Auth lives in the Elysia API (`apps/api`). This route only forwards
 * `/api/auth/*` to it, so the browser talks to this app's origin alone: the
 * OAuth state and session cookies the API sets are stored for this origin,
 * and the server (`lib/auth.ts`) receives them with every request.
 *
 * The API's `BETTER_AUTH_URL` must be this app's public origin, so Google
 * redirects back through this route.
 */

const apiOrigin = new URL(apiUrl).origin

// Headers that describe the hop to this server, not the request itself.
const DROP_REQUEST_HEADERS = ["host", "connection", "content-length"]
// The body is passed through as bytes, so these would no longer match it.
const DROP_RESPONSE_HEADERS = [
  "content-encoding",
  "content-length",
  "transfer-encoding",
  "connection",
]

async function forwardToApi(request: Request): Promise<Response> {
  const incoming = new URL(request.url)
  const target = new URL(`${incoming.pathname}${incoming.search}`, apiOrigin)
  // Only ever reach the API's auth endpoints.
  if (
    target.origin !== apiOrigin ||
    !target.pathname.startsWith("/api/auth/")
  ) {
    return Response.json({ message: "Not found" }, { status: 404 })
  }

  const headers = new Headers(request.headers)
  for (const name of DROP_REQUEST_HEADERS) headers.delete(name)
  headers.set("accept-encoding", "identity")

  const hasBody = request.method !== "GET" && request.method !== "HEAD"
  try {
    const upstream = await fetch(target, {
      method: request.method,
      headers,
      body: hasBody ? await request.arrayBuffer() : undefined,
      // The OAuth callback answers with a redirect (plus Set-Cookie): hand it
      // to the browser as is instead of following it here.
      redirect: "manual",
      cache: "no-store",
    })

    const responseHeaders = new Headers(upstream.headers)
    for (const name of DROP_RESPONSE_HEADERS) responseHeaders.delete(name)
    return new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: responseHeaders,
    })
  } catch (error) {
    console.error(`[auth] could not reach the API at ${apiOrigin}:`, error)
    return Response.json(
      { message: "Authentication service unavailable" },
      { status: 502 }
    )
  }
}

export const { GET, POST } = toNextJsHandler(forwardToApi)
