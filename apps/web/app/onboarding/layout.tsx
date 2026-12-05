import type { Metadata } from "next"
import Link from "next/link"
import { Container, Logo } from "@/components/primitives"

export const metadata: Metadata = {
  // A personal flow: nothing here belongs in search results.
  robots: { index: false, follow: false },
}

/**
 * Chrome for the onboarding: the same gradient background and skip link as the
 * rest of the site, but only the logo on top. No navbar and footer, so the
 * flow has nothing to pull the member away from it.
 */
export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="landing relative min-h-svh bg-background text-foreground">
      <div aria-hidden="true" className="aurora" />
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        Langsung ke konten
      </a>
      <div className="relative z-10 flex min-h-svh flex-col">
        <header>
          <Container className="flex justify-center py-5">
            <Link
              href="/"
              className="inline-flex rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
            >
              <Logo />
            </Link>
          </Container>
        </header>
        <main id="konten" className="flex-1 pb-12 sm:pb-16">
          {children}
        </main>
      </div>
    </div>
  )
}
