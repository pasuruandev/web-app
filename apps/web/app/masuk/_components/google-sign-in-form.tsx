"use client"

import { useActionState, useEffect } from "react"
import { CircleNotchIcon, WarningCircleIcon } from "@phosphor-icons/react"

import { site } from "@/app/_data/content"
import { authClient } from "@/lib/auth-client"

type SignInState = { error: string | null }

/**
 * Starts the Google sign-in. Login and registration are one step: Google
 * authenticates the visitor, and the API creates the account on the first
 * sign-in. On success the client navigates to Google; Google returns to the
 * API's callback, which sets the session cookie and sends the member to
 * `/member` (or back here with `?error=` if it failed). The member area
 * decides where they really go (see `MemberSessionProvider`): a member who
 * has not finished onboarding is sent on to `/onboarding`, one who has stays
 * in `/member`. `/onboarding` itself never redirects, so it must not be the
 * callback, or a returning member would land on the form again.
 */
async function signInWithGoogle(
  _previousState: SignInState
): Promise<SignInState> {
  // Absolute URLs: Better Auth requires them to match a trusted origin.
  const origin = window.location.origin
  try {
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: new URL(site.memberUrl, origin).href,
      errorCallbackURL: new URL(site.signInUrl, origin).href,
    })
    if (error) {
      return {
        error:
          "Gagal menghubungkan ke Google. Silakan coba lagi sebentar lagi.",
      }
    }
    return { error: null }
  } catch {
    return {
      error: "Gagal menghubungkan ke Google. Silakan coba lagi sebentar lagi.",
    }
  }
}

/** Multicolor "G" mark, required by Google's branding guidelines. */
function GoogleMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  )
}

/**
 * `initialError`: message for a failed attempt that came back from the OAuth
 * callback as `/masuk?error=...` (see `page.tsx`).
 */
export function GoogleSignInForm({
  initialError = null,
}: {
  initialError?: string | null
}) {
  useEffect(() => {
    // Better Auth shares cookies across ports on `localhost`, not `127.0.0.1`.
    if (window.location.hostname === "127.0.0.1") {
      const url = new URL(window.location.href)
      url.hostname = "localhost"
      window.location.replace(url.href)
    }
  }, [])

  const [state, formAction, pending] = useActionState(signInWithGoogle, {
    error: initialError,
  })

  return (
    <form action={formAction} className="flex flex-col gap-3">
      {/* Colors follow Google's button guidelines (light and dark variants). */}
      <button
        type="submit"
        disabled={pending}
        aria-busy={pending}
        className="inline-flex h-12 w-full items-center justify-center gap-3 rounded-full border border-[#747775] bg-white px-6 text-[0.95rem] font-semibold text-[#1f1f1f] shadow-sm transition-all duration-200 outline-none hover:bg-[#f8faf9] hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-px disabled:pointer-events-none disabled:opacity-70 dark:border-[#8e918f] dark:bg-[#131314] dark:text-[#e3e3e3] dark:hover:bg-[#1c1c1d]"
      >
        {pending ? (
          <CircleNotchIcon
            weight="bold"
            aria-hidden="true"
            className="size-5 animate-spin motion-reduce:animate-none"
          />
        ) : (
          <GoogleMark className="size-5" />
        )}
        {pending ? "Menghubungkan ke Google…" : "Lanjutkan dengan Google"}
      </button>
      {/* Always mounted so screen readers announce the message when it appears. */}
      <div aria-live="polite">
        {state.error ? (
          <p className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
            <WarningCircleIcon
              weight="bold"
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
            />
            {state.error}
          </p>
        ) : null}
      </div>
    </form>
  )
}
