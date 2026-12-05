import { NextResponse, type NextRequest } from "next/server"

/**
 * In local development, the web app (port 3010) and API (port 3011) share
 * Better Auth cookies because both run on `localhost`. Visiting `127.0.0.1`
 * makes API requests cross-site, so the browser drops `SameSite=Lax` OAuth
 * state and session cookies. Redirect `127.0.0.1` to `localhost` in dev.
 */
export function proxy(request: NextRequest) {
  const host = request.headers.get("host") ?? ""
  if (
    process.env.NODE_ENV === "development" &&
    (host.startsWith("127.0.0.1") || request.nextUrl.hostname === "127.0.0.1")
  ) {
    const url = request.nextUrl.clone()
    url.hostname = "localhost"
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}
