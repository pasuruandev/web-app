import { ArrowRightIcon, CheckIcon } from "@phosphor-icons/react/ssr"

import { audiences, benefits, site } from "@/app/_data/content"
import { MembershipCard } from "./membership-card"
import {
  ButtonPrimary,
  Container,
  GlassCard,
  SectionHeading,
  Wordmark,
} from "./primitives"

export function Membership() {
  return (
    <section
      id="membership"
      aria-labelledby="membership-title"
      className="scroll-mt-24 py-16 sm:py-20"
    >
      <Container className="flex flex-col gap-10">
        <SectionHeading
          id="membership-title"
          eyebrow="Membership"
          title={
            <>
              Jadi Bagian dari <Wordmark />
            </>
          }
          description="Bergabunglah bersama komunitas developer dan pegiat teknologi di Pasuruan. Temukan teman belajar, perluas koneksi profesional, dan dapatkan kesempatan berkembang bersama."
        />

        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:gap-8">
          {/* Benefits */}
          <GlassCard
            data-reveal
            className="grid overflow-hidden sm:grid-cols-2"
          >
            {benefits.map((benefit) => (
              <div
                key={benefit.title}
                className="group relative flex flex-col gap-3.5 overflow-hidden border-b border-[var(--glass-hairline)] p-6 transition-colors duration-300 last:border-b-0 hover:bg-[var(--glass-bg-strong)] sm:odd:border-r sm:[&:nth-last-child(-n+2)]:border-b-0"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(75%_75%_at_100%_0%,color-mix(in_oklch,var(--brand-green),transparent_88%),transparent_70%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-[var(--brand-green)] via-[var(--brand-orange)] to-transparent transition-transform duration-300 ease-out group-hover:scale-x-100"
                />

                <div className="relative w-fit">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-1.5 rounded-xl bg-[radial-gradient(circle,color-mix(in_oklch,var(--brand-green),transparent_70%),color-mix(in_oklch,var(--brand-orange),transparent_82%))] opacity-50 blur-md transition-all duration-300 group-hover:scale-125 group-hover:opacity-100"
                  />
                  <span
                    aria-hidden="true"
                    className="relative inline-flex size-10 items-center justify-center rounded-xl bg-[var(--card)]/90 text-[var(--brand-green-ink)] shadow-[0_2px_8px_-2px_rgb(15_60_30/0.12),inset_0_1px_0_0_rgb(255_255_255/0.8)] ring-1 ring-[var(--glass-hairline)] transition-all duration-300 ease-out group-hover:shadow-[0_8px_18px_-4px_color-mix(in_oklch,var(--brand-green),transparent_65%)] group-hover:ring-[color-mix(in_oklch,var(--brand-green),transparent_55%)] motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:scale-110 motion-safe:group-hover:-rotate-3 dark:shadow-[0_2px_8px_-2px_rgb(0_0_0/0.4),inset_0_1px_0_0_rgb(255_255_255/0.12)]"
                  >
                    <benefit.icon weight="duotone" className="size-5" />
                  </span>
                </div>

                <div className="relative flex flex-col gap-1.5 transition-transform duration-300 ease-out motion-safe:group-hover:translate-x-0.5">
                  <h3 className="text-base font-bold tracking-tight text-foreground transition-colors duration-200 group-hover:text-[var(--brand-green-ink)]">
                    {benefit.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {benefit.description}
                  </p>
                </div>
              </div>
            ))}
          </GlassCard>

          {/* Who can join + CTA */}
          <GlassCard
            strong
            data-reveal
            className="flex flex-col gap-6 p-6 sm:p-8"
          >
            <MembershipCard />
            <div>
              <h3 className="text-xl font-bold">Siapa Saja Bisa Gabung?</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                PasuruanDev terbuka untuk siapa pun. Tidak harus memiliki
                pengalaman profesional untuk bergabung.
              </p>
            </div>

            <ul className="flex flex-col gap-3">
              {audiences.map((audience) => (
                <li key={audience} className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-[image:linear-gradient(135deg,var(--brand-green),var(--brand-orange))] text-white"
                  >
                    <CheckIcon weight="bold" className="size-3.5" />
                  </span>
                  <span className="text-sm font-medium text-foreground/90">
                    {audience}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-auto flex flex-col gap-3 border-t border-[var(--glass-hairline)] pt-6">
              <ButtonPrimary href={site.signInUrl} size="lg" className="w-full">
                Gabung Sekarang
                <ArrowRightIcon weight="bold" className="size-4" />
              </ButtonPrimary>
              <p className="text-center text-xs text-muted-foreground">
                Masuk atau daftar cukup dengan akun Google.
              </p>
            </div>
          </GlassCard>
        </div>
      </Container>
    </section>
  )
}
