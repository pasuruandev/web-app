import Link from "next/link"
import { ArrowRightIcon, StarIcon } from "@phosphor-icons/react/ssr"

import { jobLevelLabel } from "@/lib/profile"
import type { PublicProfile } from "@/lib/public-profile"
import { Container, GlassCard, SectionHeading } from "./primitives"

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
            const roleText = mentor.institution
              ? `${mentor.occupationName} · ${mentor.institution}`
              : mentor.occupationName
            const chips = [
              mentor.jobLevel ? jobLevelLabel(mentor.jobLevel) : null,
              mentor.workExperienceYears !== null
                ? `${mentor.workExperienceYears} thn pengalaman`
                : null,
              mentor.regency,
            ].filter((item): item is string => Boolean(item))

            return (
              <GlassCard
                key={mentor.username}
                data-reveal
                className="group flex flex-col gap-4 p-5 transition-transform duration-200 hover:-translate-y-1"
              >
                <div className="relative aspect-square w-full overflow-hidden rounded-md border border-[var(--glass-hairline)] bg-[image:linear-gradient(135deg,color-mix(in_oklch,var(--brand-green),transparent_78%),color-mix(in_oklch,var(--brand-orange),transparent_80%))]">
                  {avatarUrl ? (
                    // Google's avatar host can refuse requests with a referrer.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={avatarUrl}
                      alt={mentor.name}
                      referrerPolicy="no-referrer"
                      decoding="async"
                      className="size-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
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

                  <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-[image:linear-gradient(135deg,#f59e0b,#ea580c)] px-2.5 py-1 text-xs font-bold text-white shadow-sm shadow-orange-500/30">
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

                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <h3 className="text-lg leading-tight font-bold text-white drop-shadow-[0_1px_2px_rgb(0_0_0/0.6)]">
                      {mentor.name}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-emerald-300 drop-shadow-[0_1px_2px_rgb(0_0_0/0.6)]">
                      {roleText}
                    </p>
                  </div>
                </div>

                {mentor.bio ? (
                  <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                    {mentor.bio}
                  </p>
                ) : null}

                {chips.length > 0 ? (
                  <ul className="flex flex-wrap gap-2">
                    {chips.map((chip) => (
                      <li key={chip}>
                        <span className="chip inline-flex rounded-full px-2.5 py-1 text-xs font-medium text-foreground/75">
                          {chip}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : null}

                {mentor.skills && mentor.skills.length > 0 ? (
                  <div>
                    <p className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                      Skills
                    </p>
                    <ul
                      aria-label={`Skills ${mentor.name}`}
                      className="mt-1.5 flex flex-wrap gap-1.5"
                    >
                      {mentor.skills.map((skill) => (
                        <li
                          key={skill}
                          className="inline-flex items-center rounded-full bg-[color-mix(in_oklch,var(--brand-green),transparent_84%)] px-2.5 py-0.5 text-xs font-semibold text-[var(--brand-green-ink)]"
                        >
                          {skill}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                <div className="mt-auto pt-2">
                  <Link
                    href={`/profile/${mentor.username}`}
                    className="glass inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-[var(--glass-bg-strong)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    Lihat Profil
                    <ArrowRightIcon
                      weight="bold"
                      aria-hidden="true"
                      className="size-4 transition-transform group-hover:translate-x-0.5"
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
