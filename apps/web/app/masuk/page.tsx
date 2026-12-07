import type { Metadata } from "next"
import { LockKeyIcon } from "@phosphor-icons/react/ssr"
import { benefits } from "@/app/_data/content"
import { Container, Eyebrow, IconTile, Wordmark } from "@/components/primitives"
import { SiteShell } from "@/components/site-shell"
import { GoogleSignInForm } from "./_components/google-sign-in-form"

export const metadata: Metadata = {
  title: "Masuk atau Daftar · PasuruanDev",
  description:
    "Masuk atau buat akun PasuruanDev dengan akun Google untuk bergabung di komunitas teknologi Pasuruan.",
  alternates: { canonical: "/masuk" },
  // A sign-in page has nothing to offer in search results.
  robots: { index: false, follow: true },
}

// Three of the membership benefits are enough to frame the sign-in step.
const highlights = benefits.slice(0, 3)

/**
 * The API's OAuth callback sends a failed attempt back here as
 * `?error=<code>`. Turned into a message for the visitor; the raw code is
 * never shown.
 */
function signInErrorMessage(error: string | string[] | undefined) {
  if (!error) return null
  if (error === "access_denied") {
    return "Proses masuk dengan Google dibatalkan. Silakan coba lagi."
  }
  return "Masuk dengan Google gagal. Silakan coba lagi."
}

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const { error } = await searchParams

  return (
    <SiteShell onLanding={false}>
      <section
        aria-labelledby="masuk-title"
        className="py-12 sm:py-16 lg:py-24"
      >
        <Container>
          <div className="grid items-start gap-x-14 gap-y-10 lg:grid-cols-2">
            {/* Intro */}
            <div className="flex flex-col items-start gap-5 lg:col-start-1 lg:row-start-1">
              <Eyebrow>Masuk · Daftar</Eyebrow>
              <h1
                id="masuk-title"
                className="text-4xl leading-[1.05] font-extrabold tracking-tight sm:text-5xl"
              >
                Satu akun untuk <span className="gradient-text">bergabung</span>{" "}
                di <Wordmark />
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Sudah punya akun atau baru pertama kali, caranya sama. Masuk
                dengan Google, dan kamu langsung jadi bagian dari komunitas.
              </p>
            </div>

            {/* Sign-in card */}
            <div className="glass-strong rounded-lg p-6 sm:p-8 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
              <h2 className="text-2xl font-extrabold">Masuk atau Daftar</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Akun baru dibuat otomatis saat pertama kali kamu masuk dengan
                Google.
              </p>
              <div className="mt-6">
                <GoogleSignInForm initialError={signInErrorMessage(error)} />
              </div>
              <p className="mt-6 flex items-start gap-2.5 border-t border-[var(--glass-hairline)] pt-5 text-xs leading-relaxed text-muted-foreground">
                <LockKeyIcon
                  weight="bold"
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-[var(--brand-green-ink)]"
                />
                Kamu tidak perlu membuat kata sandi baru. Verifikasi dilakukan
                oleh Google.
              </p>
            </div>

            {/* Benefits */}
            <ul className="flex flex-col gap-5 lg:col-start-1 lg:row-start-2">
              {highlights.map((benefit) => (
                <li key={benefit.title} className="flex items-start gap-4">
                  <IconTile>
                    <benefit.icon weight="duotone" className="size-6" />
                  </IconTile>
                  <div>
                    <h3 className="text-base font-bold">{benefit.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      {benefit.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>
    </SiteShell>
  )
}
