import { ArrowRightIcon, CheckIcon } from "@phosphor-icons/react/ssr"

import { audiences, benefits, site } from "@/app/_data/content"
import { MembershipCard } from "./membership-card"
import {
  ButtonPrimary,
  Container,
  GlassCard,
  IconTile,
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
          <div className="grid gap-4 sm:grid-cols-2">
            {benefits.map((benefit) => (
              <GlassCard
                key={benefit.title}
                data-reveal
                className="flex flex-col gap-3 p-5 transition-transform duration-200 hover:-translate-y-1"
              >
                <IconTile>
                  <benefit.icon weight="duotone" className="size-6" />
                </IconTile>
                <h3 className="text-base font-bold">{benefit.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {benefit.description}
                </p>
              </GlassCard>
            ))}
          </div>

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
