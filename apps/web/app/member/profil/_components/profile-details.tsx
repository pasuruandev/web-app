"use client"

import {
  ArrowUpRightIcon,
  AtIcon,
  BriefcaseIcon,
  BuildingsIcon,
  CalendarBlankIcon,
  ClockCounterClockwiseIcon,
  EnvelopeSimpleIcon,
  GithubLogoIcon,
  InstagramLogoIcon,
  LinkedinLogoIcon,
  MapPinIcon,
  StairsIcon,
  StarIcon,
  type Icon,
} from "@phosphor-icons/react"
import { cn } from "@workspace/ui/lib/utils"

import { MemberAvatar } from "@/components/member-avatar"
import { IconTile } from "@/components/primitives"
import type { Member } from "@/lib/dal"
import { formatMonthYear } from "@/lib/format"
import { jobLevelLabel, type ProfileValues } from "@/lib/profile"

/**
 * Card with its title in a header band, like the event page's `SectionCard`
 * (`app/events/[slug]/_components/event-sections.tsx`) but without an icon.
 */
function ProfileCard({
  id,
  title,
  className,
  children,
}: {
  id: string
  title: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <section
      aria-labelledby={id}
      className={cn("glass-strong overflow-hidden rounded-lg", className)}
    >
      <header className="border-b border-border bg-foreground/5 px-5 py-4 sm:px-6">
        <h2 id={id} className="text-lg font-bold sm:text-xl">
          {title}
        </h2>
      </header>
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  )
}

/** Placeholder for a profile field the member has not filled in. */
function Empty() {
  return <span className="font-normal text-muted-foreground">Belum diisi</span>
}

type SocialKey = "instagram" | "github" | "linkedin"

const socialAccounts: {
  key: SocialKey
  label: string
  icon: Icon
  url: (handle: string) => string
}[] = [
  {
    key: "instagram",
    label: "Instagram",
    icon: InstagramLogoIcon,
    url: (handle) => `https://www.instagram.com/${handle}`,
  },
  {
    key: "github",
    label: "GitHub",
    icon: GithubLogoIcon,
    url: (handle) => `https://github.com/${handle}`,
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    icon: LinkedinLogoIcon,
    url: (handle) => `https://www.linkedin.com/in/${handle}`,
  },
]

/**
 * Read-only view of the member's profile. `values` are the profile fields
 * currently shown, which can differ from `member.profile` right after a save
 * on the Update Profil page. `occupation` is the occupation's name: `values`
 * only has its ID, and the form's dropdown holds the names.
 */
export function ProfileDetails({
  member,
  values,
  occupation,
}: {
  member: Member
  values: ProfileValues
  occupation: string
}) {
  const domicile = [values.regency, values.province].filter(Boolean).join(", ")
  const experience =
    values.workExperience === "" ? "" : `${values.workExperience} tahun`
  const details: { label: string; icon: Icon; value: string }[] = [
    {
      label: "Username",
      icon: AtIcon,
      value: values.username ? `@${values.username}` : "",
    },
    { label: "Pekerjaan", icon: BriefcaseIcon, value: occupation },
    {
      label: "Level Pekerjaan",
      icon: StairsIcon,
      value: jobLevelLabel(values.jobLevel),
    },
    { label: "Instansi", icon: BuildingsIcon, value: values.institution },
    { label: "Domisili", icon: MapPinIcon, value: domicile },
    {
      label: "Pengalaman Kerja",
      icon: ClockCounterClockwiseIcon,
      value: experience,
    },
    { label: "Email", icon: EnvelopeSimpleIcon, value: member.email },
    {
      label: "Bergabung Sejak",
      icon: CalendarBlankIcon,
      value: formatMonthYear(member.joinedAt),
    },
  ]
  return (
    <div className="flex flex-col gap-6">
      {/* Identity + bio */}
      <section
        aria-labelledby="profil-nama"
        className="glass-strong rounded-lg p-5 sm:p-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
          <MemberAvatar
            name={values.name}
            image={member.image}
            className="size-20 text-2xl"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2
                id="profil-nama"
                className="text-2xl leading-tight font-extrabold break-words"
              >
                {values.name}
              </h2>
              {member.isMentor ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[image:linear-gradient(135deg,#f59e0b,#ea580c)] px-3 py-1 text-xs font-bold text-white shadow-sm shadow-orange-500/25">
                  <StarIcon
                    weight="fill"
                    aria-hidden="true"
                    className="size-3.5 shrink-0"
                  />
                  <span>Mentor</span>
                </span>
              ) : null}
            </div>
            {values.username ? (
              <p className="mt-0.5 text-sm font-semibold text-[var(--brand-green-ink)]">
                @{values.username}
              </p>
            ) : null}
            <p className="mt-1 text-sm text-muted-foreground">
              {[occupation, values.regency].filter(Boolean).join(" · ") ||
                "Pekerjaan dan domisili belum diisi"}
            </p>
          </div>
        </div>

        <div className="mt-5 border-t border-[var(--glass-hairline)] pt-5">
          <h3 className="text-sm font-semibold">Tentang Saya</h3>
          <p className="mt-2 max-w-prose text-sm leading-relaxed whitespace-pre-line text-foreground/85">
            {values.bio || <Empty />}
          </p>
        </div>

        <div className="mt-5 border-t border-[var(--glass-hairline)] pt-5">
          <h3 className="text-sm font-semibold">Skills</h3>
          {values.skills.length > 0 ? (
            <ul className="mt-2.5 flex flex-wrap gap-2">
              {values.skills.map((skill) => (
                <li
                  key={skill}
                  className="inline-flex items-center rounded-full bg-[color-mix(in_oklch,var(--brand-green),transparent_84%)] px-3 py-1 text-xs font-semibold text-[var(--brand-green-ink)]"
                >
                  {skill}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm">
              <Empty />
            </p>
          )}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <ProfileCard
          id="profil-detail"
          title="Detail Profil"
          className="lg:col-span-2"
        >
          <dl className="grid gap-4 sm:grid-cols-2">
            {details.map((item) => (
              <div key={item.label} className="flex items-start gap-3">
                <IconTile className="size-10">
                  <item.icon weight="duotone" className="size-5" />
                </IconTile>
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">
                    {item.label}
                  </dt>
                  <dd className="text-sm font-semibold break-words">
                    {item.value || <Empty />}
                  </dd>
                </div>
              </div>
            ))}
          </dl>
        </ProfileCard>

        <ProfileCard id="profil-sosial" title="Sosial Media">
          {/* Rows carry their own padding (for the hover area); the negative
              margin lines them up with the header title. */}
          <ul className="-mx-2 flex flex-col gap-2">
            {socialAccounts.map((social) => {
              const handle = values[social.key]
              const content = (
                <>
                  <IconTile className="size-10">
                    <social.icon weight="duotone" className="size-5" />
                  </IconTile>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold">
                      {social.label}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {handle ? `@${handle}` : "Belum diisi"}
                    </span>
                  </span>
                </>
              )

              return (
                <li key={social.key}>
                  {handle ? (
                    <a
                      href={social.url(encodeURIComponent(handle))}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center gap-3 rounded-md p-2 transition-colors outline-none hover:bg-[color-mix(in_oklch,var(--brand-green),transparent_90%)] focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {content}
                      <ArrowUpRightIcon
                        weight="bold"
                        aria-hidden="true"
                        className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                      />
                      <span className="sr-only">(buka di tab baru)</span>
                    </a>
                  ) : (
                    <div className="flex items-center gap-3 p-2">{content}</div>
                  )}
                </li>
              )
            })}
          </ul>
        </ProfileCard>
      </div>
    </div>
  )
}
