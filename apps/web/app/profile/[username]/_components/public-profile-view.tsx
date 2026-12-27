import type { Icon } from "@phosphor-icons/react"
import {
  ArrowUpRightIcon,
  BriefcaseIcon,
  BuildingsIcon,
  CalendarCheckIcon,
  ClockIcon,
  GithubLogoIcon,
  InstagramLogoIcon,
  LinkedinLogoIcon,
  MapPinIcon,
  MedalIcon,
  QuotesIcon,
  StarIcon,
} from "@phosphor-icons/react/ssr"
import { cn } from "@workspace/ui/lib/utils"

import { MemberAvatar } from "@/components/member-avatar"
import { Container } from "@/components/primitives"
import { PortfolioSection } from "@/components/portfolio-section"
import type { PublicProfile } from "@/lib/public-profile"
import { ProfileCover } from "./profile-cover"

type SocialKey = "instagram" | "github" | "linkedin"

const socialAccounts: {
  key: SocialKey
  label: string
  icon: Icon
  /**
   * Fill of the round icon badge. Instagram orange, GitHub neutral, LinkedIn
   * green. The colours are fixed, not themed: the dark theme lightens the
   * brand tokens, which would wash out the white glyph.
   */
  badge: string
  url: (handle: string) => string
}[] = [
  {
    key: "instagram",
    label: "Instagram",
    icon: InstagramLogoIcon,
    badge: "bg-[image:linear-gradient(135deg,#c2410c,#f97316)] text-white",
    url: (handle) => `https://www.instagram.com/${handle}`,
  },
  {
    key: "github",
    label: "GitHub",
    icon: GithubLogoIcon,
    badge: "bg-foreground text-background",
    url: (handle) => `https://github.com/${handle}`,
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    icon: LinkedinLogoIcon,
    badge: "bg-[image:linear-gradient(135deg,#15803d,#16a34a)] text-white",
    url: (handle) => `https://www.linkedin.com/in/${handle}`,
  },
]

/**
 * Google serves avatars at 96px (`=s96-c`), but this page shows the avatar at
 * up to 144px, so 288px on a 2x screen. Ask Google for a larger copy; any
 * other URL is left alone.
 */
function largeGoogleAvatar(image: string | null) {
  return image?.replace(/=s\d+-c$/, "=s480-c") ?? null
}

/** Frosted pill for one fact about the member. `primary` tints it green. */
function Chip({
  icon: ChipIcon,
  primary = false,
  children,
}: {
  icon: Icon
  primary?: boolean
  children: React.ReactNode
}) {
  return (
    <li
      className={cn(
        "inline-flex max-w-full items-center gap-2 rounded-full px-3.5 py-1.5 text-sm leading-tight font-semibold",
        primary
          ? "bg-[color-mix(in_oklch,var(--brand-green),transparent_82%)] text-[var(--brand-green-ink)]"
          : "glass text-foreground/85"
      )}
    >
      <ChipIcon weight="bold" aria-hidden="true" className="size-4 shrink-0" />
      <span className="min-w-0 break-words">{children}</span>
    </li>
  )
}

/**
 * Job and level as one badge made of two segments stuck together: green for
 * the job, orange for the level. One shape, but each half has its own fill so
 * they still read as two facts. Without a level it is just the job chip.
 */
function JobBadge({ job, level }: { job: string; level: string | null }) {
  if (!level) {
    return (
      <Chip icon={BriefcaseIcon} primary>
        {job}
      </Chip>
    )
  }

  return (
    <li className="inline-flex max-w-full items-stretch overflow-hidden rounded-full text-sm leading-tight font-semibold">
      <span className="inline-flex min-w-0 items-center gap-2 bg-[color-mix(in_oklch,var(--brand-green),transparent_82%)] py-1.5 pr-3 pl-3.5 text-[var(--brand-green-ink)]">
        <BriefcaseIcon
          weight="bold"
          aria-hidden="true"
          className="size-4 shrink-0"
        />
        <span className="min-w-0 break-words">{job}</span>
      </span>
      <span className="inline-flex shrink-0 items-center gap-1.5 bg-[color-mix(in_oklch,var(--brand-orange),transparent_80%)] py-1.5 pr-3.5 pl-3 text-[var(--brand-orange-ink)]">
        <MedalIcon
          weight="bold"
          aria-hidden="true"
          className="size-4 shrink-0"
        />
        {level}
      </span>
    </li>
  )
}

/**
 * One member's public page: a cover with the avatar on its edge, the name
 * large, facts about the member as badges (job, level, experience, place,
 * member since), social links as buttons, and the bio set big. Anything the
 * member left empty is simply left out.
 */
export function PublicProfileView({ profile }: { profile: PublicProfile }) {
  const socials = socialAccounts.flatMap((social) => {
    const handle = profile[social.key]
    return handle ? [{ ...social, handle }] : []
  })

  return (
    <section aria-labelledby="profil-nama" className="pt-6 pb-4 sm:pt-8">
      <Container className="flex flex-col gap-10 sm:gap-12">
        <div className="flex flex-col gap-6">
          <ProfileCover />

          <div className="flex flex-col gap-6 px-1 sm:px-8 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
            {/* Centered on phones, left-aligned from `sm` up. */}
            <div className="min-w-0 text-center sm:text-left">
              {/* Pulled up so the avatar straddles the cover's bottom edge.
                  `relative z-10` keeps it above the cover, which is positioned
                  and would otherwise paint over the avatar's top half. */}
              <div className="relative z-10 mx-auto -mt-14 mb-4 w-fit sm:mx-0 sm:-mt-[4.5rem]">
                <MemberAvatar
                  name={profile.name}
                  image={largeGoogleAvatar(profile.image)}
                  sizes="(min-width: 640px) 144px, 112px"
                  quality={95}
                  className="size-28 text-4xl shadow-xl ring-4 ring-background sm:size-36 sm:text-5xl"
                />
              </div>
              <h1
                id="profil-nama"
                className="text-4xl leading-[1.05] font-extrabold break-words sm:text-5xl lg:text-6xl"
              >
                {profile.name}
              </h1>
              <p className="gradient-text mx-auto mt-2 w-fit text-xl font-bold break-all sm:mx-0">
                @{profile.username}
              </p>
              <ul className="mt-5 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                {profile.isMentor ? (
                  <li className="inline-flex items-center gap-1.5 rounded-full bg-[image:linear-gradient(135deg,#f59e0b,#ea580c)] px-3.5 py-1.5 text-sm leading-tight font-bold text-white shadow-sm shadow-orange-500/25">
                    <StarIcon
                      weight="fill"
                      aria-hidden="true"
                      className="size-4 shrink-0"
                    />
                    <span>Mentor</span>
                  </li>
                ) : null}
                <JobBadge
                  job={profile.occupationName}
                  level={
                    profile.jobLevel
                      ? `${profile.jobLevel.charAt(0).toUpperCase()}${profile.jobLevel.slice(1)} Level`
                      : null
                  }
                />
                {profile.workExperienceYears !== null ? (
                  <Chip icon={ClockIcon}>
                    <b>{profile.workExperienceYears}</b> Tahun Pengalaman
                  </Chip>
                ) : null}
                {profile.institution ? (
                  <Chip icon={BuildingsIcon}>{profile.institution}</Chip>
                ) : null}
                <Chip icon={MapPinIcon}>
                  {profile.regency}, {profile.province}
                </Chip>
                <Chip icon={CalendarCheckIcon}>
                  Anggota sejak{" "}
                  {profile.joinedYear ?? profile.joinedAt.slice(0, 4)}
                </Chip>
              </ul>
              {profile.skills && profile.skills.length > 0 ? (
                <div className="mt-4">
                  <p
                    id="profil-skills"
                    className="text-xs font-bold tracking-widest text-muted-foreground uppercase"
                  >
                    Skills
                  </p>
                  <ul
                    aria-labelledby="profil-skills"
                    className="mt-2 flex flex-wrap justify-center gap-1.5 sm:justify-start"
                  >
                    {profile.skills.map((skill) => (
                      <li
                        key={skill}
                        className="inline-flex items-center rounded-full bg-[color-mix(in_oklch,var(--brand-green),transparent_84%)] px-3 py-1 text-xs font-semibold text-[var(--brand-green-ink)]"
                      >
                        {skill}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>

            {socials.length > 0 ? (
              // Phones: one full-width row each. Tablets: a wrapping row.
              // Desktop: an equal-width column beside the name, so the links
              // never break into a lopsided 2 + 1.
              <ul
                aria-label="Sosial media"
                className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap lg:w-64 lg:shrink-0 lg:flex-col"
              >
                {socials.map((social) => (
                  <li key={social.key}>
                    <a
                      href={social.url(encodeURIComponent(social.handle))}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group glass flex h-12 w-full items-center gap-2.5 rounded-full pr-4 pl-1.5 text-sm font-semibold transition-all duration-200 outline-none hover:-translate-y-0.5 hover:bg-[var(--glass-bg-strong)] focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:w-auto lg:w-full"
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "inline-flex size-9 shrink-0 items-center justify-center rounded-full",
                          social.badge
                        )}
                      >
                        <social.icon weight="fill" className="size-5" />
                      </span>
                      <span className="flex min-w-0 flex-col leading-tight">
                        <span>{social.label}</span>
                        <span className="truncate text-xs font-normal text-muted-foreground">
                          @{social.handle}
                        </span>
                      </span>
                      <ArrowUpRightIcon
                        weight="bold"
                        aria-hidden="true"
                        className="ml-auto size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                      />
                      <span className="sr-only">(buka di tab baru)</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>

        {profile.bio ? (
          <section
            aria-labelledby="profil-tentang"
            data-reveal
            className="px-1 sm:px-8"
          >
            <h2
              id="profil-tentang"
              className="text-sm font-bold tracking-widest text-[var(--brand-orange-ink)] uppercase"
            >
              Tentang
            </h2>
            {/* `w-fit` sizes the block to the text and the quote mark floats,
                so it sits at the end of a one-line bio instead of across the
                page, and a long bio only wraps around it for two lines. */}
            <div className="relative mt-4 w-fit max-w-full pl-6 sm:pl-8">
              <span
                aria-hidden="true"
                className="absolute inset-y-1 left-0 w-1 rounded-full bg-[image:linear-gradient(180deg,var(--brand-green),var(--brand-orange))]"
              />
              <p className="max-w-3xl text-xl leading-relaxed font-medium whitespace-pre-line text-foreground/90 sm:text-2xl">
                <QuotesIcon
                  weight="fill"
                  aria-hidden="true"
                  className="float-right -mt-2 ml-4 size-14 text-[var(--brand-orange)] opacity-15 sm:-mt-3 sm:ml-6 sm:size-20"
                />
                {profile.bio}
              </p>
            </div>
          </section>
        ) : null}
        <div className="px-1 sm:px-8">
          <PortfolioSection username={profile.username} />
        </div>
      </Container>
    </section>
  )
}
