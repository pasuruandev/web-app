import Image from "next/image"
import Link from "next/link"
import {
  ArrowRightIcon,
  BriefcaseIcon,
  MapPinIcon,
  StarIcon,
} from "@phosphor-icons/react/ssr"

import { jobLevelLabel } from "@/lib/profile"
import type { PublicProfile } from "@/lib/public-profile"
import { Container, GlassCard, SectionHeading } from "./primitives"

const MAX_VISIBLE_SKILLS = 5

function getInitials(name: string) {
  const letters = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
  return letters.toUpperCase() || "?"
}

function largeGoogleAvatar(image: string | null) {
  return image?.replace(/=s\d+-c$/, "=s320-c") ?? null
}

/**
 * Landing page section after Events: introduces PasuruanDev community mentors
 * fetched from the API (`GET /members/mentors`).
 */
export function Mentors({ mentors }: { mentors: PublicProfile[] }) {
  if (mentors.length === 0) {
    return null
  }

  return (
    <section
      id="mentor"
      aria-labelledby="mentor-title"
      className="scroll-mt-24 py-16 sm:py-20"
    >
      <Container className="flex flex-col gap-10">
        <SectionHeading
          id="mentor-title"
          eyebrow="Mentor & Praktisi"
          title="Belajar Langsung dari Praktisi Berpengalaman"
          description="Dapatkan arahan teknis, ulasan kode, hingga konsultasi karier bersama para mentor PasuruanDev yang aktif berkarya di industri teknologi."
        />

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {mentors.map((mentor) => {
            const avatarUrl = largeGoogleAvatar(mentor.image)
            const careerMeta = [
              mentor.jobLevel ? jobLevelLabel(mentor.jobLevel) : null,
              mentor.workExperienceYears !== null
                ? `${mentor.workExperienceYears} thn`
                : null,
            ]
              .filter((item): item is string => Boolean(item))
              .join(" · ")

            const skills = mentor.skills ?? []
            const visibleSkills = skills.slice(0, MAX_VISIBLE_SKILLS)
            const remainingSkillsCount = skills.length - visibleSkills.length

            return (
              <GlassCard
                key={mentor.username}
                data-reveal
                className="group relative flex flex-col gap-4 overflow-hidden p-6 transition-[background-color,border-color,box-shadow] duration-300 hover:border-[color-mix(in_oklch,var(--brand-green),transparent_70%)] hover:bg-[var(--glass-bg-strong)]"
              >
                {/* Hover top accent hairline & soft aurora corner glow */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-[var(--brand-green)] via-[var(--brand-orange)] to-transparent transition-transform duration-300 ease-out group-hover:scale-x-100"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_65%_at_100%_0%,color-mix(in_oklch,var(--brand-green),transparent_88%),transparent_70%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />

                {/* Large portrait photo */}
                <div className="relative aspect-square w-full overflow-hidden rounded-md border border-[var(--glass-hairline)] bg-[image:linear-gradient(135deg,color-mix(in_oklch,var(--brand-green),transparent_78%),color-mix(in_oklch,var(--brand-orange),transparent_80%))]">
                  {avatarUrl ? (
                    <Image
                      src={avatarUrl}
                      alt={mentor.name}
                      fill
                      sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                      className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="flex size-full items-center justify-center pb-12 select-none"
                    >
                      <span className="flex size-20 items-center justify-center rounded-md bg-[image:linear-gradient(135deg,var(--brand-green-strong),var(--brand-orange-strong))] text-2xl font-extrabold tracking-tight text-white shadow-[0_10px_28px_-10px_rgb(15_60_30/0.55)] transition-transform duration-300 group-hover:scale-105">
                        {getInitials(mentor.name)}
                      </span>
                    </div>
                  )}

                  <span className="absolute top-3 left-3 z-10 inline-flex items-center gap-1 rounded-full bg-[image:linear-gradient(135deg,#f59e0b,#ea580c)] px-2.5 py-1 text-xs font-bold text-white shadow-sm shadow-orange-500/30">
                    <StarIcon
                      weight="fill"
                      aria-hidden="true"
                      className="size-3.5 shrink-0"
                    />
                    Mentor
                  </span>

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/90 via-black/55 to-transparent"
                  />

                  <div className="absolute inset-x-0 bottom-0 z-10 p-4">
                    <h3 className="text-lg leading-tight font-bold text-white drop-shadow-[0_1px_2px_rgb(0_0_0/0.6)]">
                      {mentor.name}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-emerald-300 drop-shadow-[0_1px_2px_rgb(0_0_0/0.6)]">
                      {mentor.occupationName}
                    </p>
                    {mentor.institution ? (
                      <p className="mt-0.5 text-xs font-medium text-white/80 drop-shadow-[0_1px_2px_rgb(0_0_0/0.6)]">
                        {mentor.institution}
                      </p>
                    ) : null}
                  </div>
                </div>

                {/* Metadata strip: seniority/experience + location */}
                {careerMeta || mentor.regency ? (
                  <div className="relative flex flex-wrap items-center gap-x-4 gap-y-1.5 border-y border-[var(--glass-hairline)] py-2.5 text-xs font-medium text-muted-foreground">
                    {careerMeta ? (
                      <span className="inline-flex items-center gap-1.5">
                        <BriefcaseIcon
                          weight="duotone"
                          aria-hidden="true"
                          className="size-3.5 shrink-0 text-[var(--brand-green-ink)]"
                        />
                        {careerMeta}
                      </span>
                    ) : null}
                    {mentor.regency ? (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPinIcon
                          weight="duotone"
                          aria-hidden="true"
                          className="size-3.5 shrink-0 text-[var(--brand-orange-ink)]"
                        />
                        {mentor.regency}
                      </span>
                    ) : null}
                  </div>
                ) : null}

                {/* Bio */}
                {mentor.bio ? (
                  <p className="relative line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                    {mentor.bio}
                  </p>
                ) : null}

                {/* Skills */}
                {visibleSkills.length > 0 ? (
                  <div className="relative">
                    <p className="text-[11px] font-bold tracking-wider text-muted-foreground/80 uppercase">
                      Keahlian
                    </p>
                    <ul
                      aria-label={`Skills ${mentor.name}`}
                      className="mt-2 flex flex-wrap gap-1.5"
                    >
                      {visibleSkills.map((skill) => (
                        <li
                          key={skill}
                          className="inline-flex items-center rounded-full border border-[color-mix(in_oklch,var(--brand-green),transparent_78%)] bg-[color-mix(in_oklch,var(--brand-green),transparent_88%)] px-2.5 py-0.5 text-xs font-semibold text-[var(--brand-green-ink)]"
                        >
                          {skill}
                        </li>
                      ))}
                      {remainingSkillsCount > 0 ? (
                        <li className="chip inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
                          +{remainingSkillsCount}
                        </li>
                      ) : null}
                    </ul>
                  </div>
                ) : null}

                {/* Footer CTA */}
                <div className="relative mt-auto pt-2">
                  <Link
                    href={`/profile/${mentor.username}`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[var(--glass-border)] bg-[var(--glass-bg)] px-4 py-2.5 text-sm font-semibold text-foreground shadow-[var(--glass-shadow)] transition-[color,background-color,border-color,box-shadow] duration-200 hover:border-[color-mix(in_oklch,var(--brand-green),transparent_55%)] hover:bg-[var(--glass-bg-strong)] hover:text-[var(--brand-green-ink)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    Lihat Profil
                    <ArrowRightIcon
                      weight="bold"
                      aria-hidden="true"
                      className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    />
                  </Link>
                </div>
              </GlassCard>
            )
          })}
        </div>
      </Container>
    </section>
  )
}
