import { ArrowRightIcon, CalendarBlankIcon } from "@phosphor-icons/react/ssr"

import { site } from "@/app/_data/content"
import { GlyphMatrix } from "./glyph-matrix"
import { ButtonGlass, ButtonPrimary, Container } from "./primitives"

/** `eventsHref` is "/#event" on pages other than the landing page. */
export function JoinCta({ eventsHref = "#event" }: { eventsHref?: string }) {
  return (
    <section aria-labelledby="join-title" className="py-16 sm:py-20">
      <Container>
        <div
          data-reveal
          className="glass-strong relative overflow-hidden rounded-lg px-6 py-14 text-center sm:px-10 sm:py-16"
        >
          {/* Vibrant gradient wash */}
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[image:radial-gradient(60%_80%_at_20%_10%,color-mix(in_oklch,var(--brand-green),transparent_72%),transparent_60%),radial-gradient(60%_80%_at_85%_90%,color-mix(in_oklch,var(--brand-orange),transparent_74%),transparent_60%)]"
          />
          <GlyphMatrix
            className="absolute inset-0 -z-10 opacity-35"
            cellSize={16}
            mutationRate={0.04}
            interval={90}
            fadeBottom={0.5}
          />

          <h2
            id="join-title"
            className="mx-auto max-w-2xl text-3xl leading-tight font-extrabold sm:text-4xl lg:text-5xl"
          >
            Your Tech Journey <span className="gradient-text">Starts Here</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Belajar hal baru, bertemu orang-orang dengan minat yang sama, dan
            tumbuh bersama ekosistem teknologi Pasuruan.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <ButtonPrimary href={site.signInUrl} size="lg">
              Gabung PasuruanDev
              <ArrowRightIcon weight="bold" className="size-4" />
            </ButtonPrimary>
            <ButtonGlass href={eventsHref} size="lg">
              <CalendarBlankIcon weight="bold" className="size-4" />
              Ikuti Event Kami
            </ButtonGlass>
          </div>
        </div>
      </Container>
    </section>
  )
}
