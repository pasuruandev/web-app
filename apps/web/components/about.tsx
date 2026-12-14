import Image from "next/image"
import { CheckIcon, TargetIcon } from "@phosphor-icons/react/ssr"

import { about, values } from "@/app/_data/content"
import {
  BrandWatermark,
  Container,
  GlassCard,
  IconTile,
  SectionHeading,
  Wordmark,
} from "./primitives"

export function About() {
  return (
    <section
      id="tentang"
      aria-labelledby="tentang-title"
      className="scroll-mt-24 py-16 sm:py-20"
    >
      <Container className="flex flex-col gap-10">
        <SectionHeading
          id="tentang-title"
          eyebrow="Tentang Kami"
          title={
            <>
              Kenalan dengan <Wordmark />
            </>
          }
        />

        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
          {/* Narrative + photo */}
          <div data-reveal className="flex flex-col gap-6">
            <div className="flex flex-col gap-4">
              {about.paragraphs.map((p) => (
                <p
                  key={p}
                  className="text-base leading-relaxed text-muted-foreground sm:text-lg"
                >
                  {p}
                </p>
              ))}
            </div>

            <figure className="glass overflow-hidden rounded-lg p-2">
              <div className="relative aspect-[16/10] overflow-hidden rounded-sm">
                <Image
                  src={about.photo.image}
                  alt={about.photo.alt}
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="px-3 py-2.5 text-sm text-muted-foreground">
                {about.photo.caption}
              </figcaption>
            </figure>
          </div>

          {/* Vision + Mission */}
          <GlassCard
            strong
            data-reveal
            className="group relative flex flex-col gap-6 overflow-hidden p-6 sm:p-8"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(65%_65%_at_100%_100%,color-mix(in_oklch,var(--brand-orange),transparent_85%),transparent_65%),radial-gradient(60%_60%_at_75%_85%,color-mix(in_oklch,var(--brand-green),transparent_84%),transparent_70%)] opacity-80 transition-opacity duration-500 group-hover:opacity-100"
            />
            <BrandWatermark
              aria-hidden="true"
              className="absolute -right-10 -bottom-12 w-72 [mask-image:radial-gradient(ellipse_at_bottom_right,black_35%,transparent_85%)] opacity-85 transition-transform duration-500 ease-out group-hover:scale-105 sm:-right-8 sm:-bottom-14 sm:w-80 dark:opacity-60 dark:invert"
            />
            <div className="relative flex items-start gap-4">
              <IconTile>
                <TargetIcon weight="duotone" className="size-6" />
              </IconTile>
              <div>
                <h3 className="text-lg font-bold">Visi</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {about.vision}
                </p>
              </div>
            </div>

            <div className="relative h-px w-full bg-[var(--glass-hairline)]" />

            <div className="relative">
              <h3 className="text-lg font-bold">Misi</h3>
              <ul className="mt-3 flex flex-col gap-3">
                {about.missions.map((mission) => (
                  <li key={mission} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_oklch,var(--brand-green),transparent_82%)] text-[var(--brand-green-ink)]"
                    >
                      <CheckIcon weight="bold" className="size-3.5" />
                    </span>
                    <span className="text-sm leading-relaxed text-foreground/90">
                      {mission}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </GlassCard>
        </div>

        {/* Values */}
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {values.map((value) => (
            // The scroll-reveal animation owns `translate` on this element, so
            // the hover lift lives on the inner card instead.
            <li key={value.title} data-reveal>
              <div className="group flex h-full items-start gap-4 rounded-[1.75rem] bg-[linear-gradient(180deg,color-mix(in_oklch,var(--brand-green),transparent_88%),color-mix(in_oklch,var(--brand-green),transparent_95%))] p-5 transition-shadow duration-300 hover:shadow-[0_20px_40px_-30px_rgb(21_128_61/0.5)] motion-safe:transition-[translate,box-shadow] motion-safe:hover:-translate-y-1 motion-reduce:transition-none sm:flex-col sm:items-center sm:gap-4 sm:p-7 sm:text-center">
                <span
                  aria-hidden="true"
                  className="inline-flex size-14 shrink-0 items-center justify-center rounded-full bg-card text-[var(--brand-green-ink)] shadow-[0_10px_24px_-12px_rgb(21_128_61/0.5)] transition-transform duration-300 ease-out motion-safe:group-hover:scale-110 motion-reduce:transition-none"
                >
                  <value.icon weight="duotone" className="size-7" />
                </span>
                <div className="flex flex-col gap-1.5">
                  <h3 className="text-lg leading-tight font-bold">
                    {value.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {value.description}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
