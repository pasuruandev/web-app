import Image from "next/image"
import type { Icon } from "@phosphor-icons/react"
import {
  ArrowRightIcon,
  BookOpenIcon,
  CalendarBlankIcon,
  TrendUpIcon,
  UsersThreeIcon,
} from "@phosphor-icons/react/ssr"
import { cn } from "@workspace/ui/lib/utils"

import { site, stats } from "@/app/_data/content"
import photoLaunching from "@/assets/pasuruandev/meetup-1-launching.webp"
import photoSharing from "@/assets/pasuruandev/sharing-session.webp"
import photoWorkshop from "@/assets/pasuruandev/workshop-praktik.webp"
import { AnimatedGradientText } from "./animated-gradient-text"
import { HeroFrontPhoto } from "./hero-front-photo"
import { Meteors } from "./meteors"
import { NumberTicker } from "./number-ticker"
import { TextAnimate } from "./text-animate"
import { ButtonGlass, ButtonPrimary, Container, Eyebrow } from "./primitives"

/** Three floating labels that sum up the community's promise. */
const floatingWords: {
  label: string
  icon: Icon
  tone: string
  position: string
}[] = [
  {
    label: "Connect",
    icon: UsersThreeIcon,
    tone: "text-[var(--brand-green-ink)]",
    position: "left-0 top-2 sm:-left-4",
  },
  {
    label: "Learn",
    icon: BookOpenIcon,
    tone: "text-[var(--brand-orange-ink)]",
    position: "right-0 top-1/2 -translate-y-1/2 sm:-right-5",
  },
  {
    label: "Grow",
    icon: TrendUpIcon,
    tone: "text-[var(--brand-green-ink)]",
    position: "bottom-2 left-6 sm:bottom-4 sm:left-10",
  },
]

export function Hero() {
  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      className="relative overflow-hidden pt-12 pb-10 sm:pt-16 lg:pt-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 hidden overflow-hidden dark:block"
      >
        <Meteors number={24} />
      </div>
      <Container className="relative z-10">
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          {/* Copy */}
          <div data-reveal className="flex flex-col items-start gap-6">
            <Eyebrow animated>
              <AnimatedGradientText>
                Software Engineering Community
              </AnimatedGradientText>
            </Eyebrow>

            <h1
              id="hero-title"
              className="text-4xl leading-[1.05] font-extrabold tracking-tight sm:text-5xl lg:text-6xl"
            >
              Connect, Learn, and Grow with{" "}
              <TextAnimate
                segments={[
                  { text: "Pasuruan" },
                  {
                    text: "dev",
                    className: "font-normal",
                  },
                ]}
              />
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Komunitas teknologi di Pasuruan (Jawa Timur) yang mempertemukan
              para developer, designer, dan tech enthusiast untuk belajar,
              berbagi, berkolaborasi, serta berkembang bersama.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row">
              <ButtonPrimary href={site.signInUrl} size="lg">
                Gabung Komunitas
                <ArrowRightIcon weight="bold" className="size-4" />
              </ButtonPrimary>
              <ButtonGlass href="#event" size="lg">
                <CalendarBlankIcon weight="bold" className="size-4" />
                Jelajahi Event
              </ButtonGlass>
            </div>

            {/* Stats */}
            <dl className="mt-2 grid w-full max-w-xl grid-cols-2 gap-3 sm:grid-cols-4">
              {stats.map((stat, idx) => {
                const match = stat.value.match(/^(\d+)(.*)$/)
                const numericValue = match ? Number(match[1]) : null
                const suffix = match ? match[2] : ""
                return (
                  <div key={stat.label} className="glass rounded-lg px-4 py-3">
                    <dt className="sr-only">{stat.label}</dt>
                    <dd className="text-2xl font-extrabold text-foreground">
                      {numericValue !== null ? (
                        <>
                          <NumberTicker
                            value={numericValue}
                            delay={idx * 0.08}
                          />
                          {suffix}
                        </>
                      ) : (
                        stat.value
                      )}
                    </dd>
                    <p
                      aria-hidden="true"
                      className="mt-0.5 text-xs text-muted-foreground"
                    >
                      {stat.label}
                    </p>
                  </div>
                )
              })}
            </dl>
          </div>

          {/* Visual — layered stack of community photos */}
          <div data-reveal className="relative">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-10 -z-10 rounded-full bg-[image:radial-gradient(60%_60%_at_30%_30%,color-mix(in_oklch,var(--brand-green),transparent_86%),transparent_72%),radial-gradient(55%_55%_at_75%_72%,color-mix(in_oklch,var(--brand-orange),transparent_88%),transparent_72%)] blur-3xl"
            />

            <div className="relative aspect-square w-full sm:aspect-[5/4]">
              {/* Back-right photo (furthest back) */}
              <figure className="glass absolute top-0 right-[5%] w-[48%] rotate-[9deg] overflow-hidden rounded-lg p-1.5">
                <div className="relative aspect-[4/3] overflow-hidden rounded-sm">
                  <Image
                    src={photoLaunching}
                    alt="Foto bersama puluhan peserta pada meetup dan launching PasuruanDev."
                    fill
                    sizes="(min-width: 1024px) 22vw, 40vw"
                    className="object-cover"
                  />
                </div>
              </figure>

              {/* Back-left photo */}
              <figure className="glass absolute top-[10%] left-0 w-[56%] -rotate-6 overflow-hidden rounded-lg p-1.5">
                <div className="relative aspect-[4/3] overflow-hidden rounded-sm">
                  <Image
                    src={photoWorkshop}
                    alt="Mentor membantu peserta mengerjakan materi di laptop saat workshop."
                    fill
                    sizes="(min-width: 1024px) 25vw, 45vw"
                    className="object-cover"
                  />
                </div>
              </figure>

              {/* Bottom-right photo */}
              <figure className="glass absolute right-0 bottom-[6%] w-[50%] rotate-6 overflow-hidden rounded-lg p-1.5">
                <div className="relative aspect-[4/3] overflow-hidden rounded-sm">
                  <Image
                    src={photoSharing}
                    alt="Peserta menyimak presentasi saat sharing session komunitas."
                    fill
                    sizes="(min-width: 1024px) 22vw, 40vw"
                    className="object-cover"
                  />
                </div>
              </figure>

              {/* Main front photo — auto-alternating, interactive */}
              <HeroFrontPhoto />
            </div>

            {/* Floating words: Connect · Learn · Grow */}
            {floatingWords.map((word) => (
              <span
                key={word.label}
                className={cn(
                  "glass-strong absolute inline-flex items-center gap-2.5 rounded-full py-2.5 pr-5 pl-2.5",
                  word.position
                )}
              >
                <span
                  aria-hidden="true"
                  className="inline-flex size-10 items-center justify-center rounded-full border border-[var(--glass-hairline)] bg-[image:linear-gradient(135deg,color-mix(in_oklch,var(--brand-green),transparent_84%),color-mix(in_oklch,var(--brand-orange),transparent_86%))]"
                >
                  <word.icon
                    weight="duotone"
                    className={cn("size-5", word.tone)}
                  />
                </span>
                <span className="text-base font-bold text-foreground sm:text-lg">
                  {word.label}
                </span>
              </span>
            ))}
          </div>
        </div>
      </Container>
    </section>
  )
}
