import Link from "next/link"
import type { Icon } from "@phosphor-icons/react"
import {
  ArticleIcon,
  CheckCircleIcon,
  ClipboardTextIcon,
  GiftIcon,
  HandshakeIcon,
  InfoIcon,
  ListChecksIcon,
  MicrophoneStageIcon,
} from "@phosphor-icons/react/ssr"

import { MemberAvatar } from "@/components/member-avatar"
import { IconTile } from "@/components/primitives"
import { site, type EventItem } from "../../../_data/content"

function SectionCard({
  id,
  title,
  icon: Icon,
  children,
}: {
  id: string
  title: string
  icon: Icon
  children: React.ReactNode
}) {
  return (
    <section
      aria-labelledby={id}
      className="glass-strong overflow-hidden rounded-lg"
    >
      {/* Header: icon and title on a soft grey band, divided from the body by a line */}
      <header className="flex items-center gap-3.5 border-b border-border bg-foreground/5 px-6 py-4 sm:px-8 sm:py-5">
        <IconTile className="size-10 rounded-md">
          <Icon weight="duotone" className="size-5" />
        </IconTile>
        <h2 id={id} className="text-lg font-bold sm:text-xl">
          {title}
        </h2>
      </header>

      <div className="p-6 sm:p-8">{children}</div>
    </section>
  )
}

export function AboutSection({ event }: { event: EventItem }) {
  const paragraphs = event.longDescription ?? [event.description]
  return (
    <SectionCard id="tentang-event" title="Tentang Event" icon={ArticleIcon}>
      <div className="flex flex-col gap-4">
        {paragraphs.map((paragraph) => (
          <p
            key={paragraph}
            className="text-base leading-relaxed text-foreground/85"
          >
            {paragraph}
          </p>
        ))}
      </div>
    </SectionCard>
  )
}

export function BenefitsSection({ benefits }: { benefits: string[] }) {
  return (
    <SectionCard id="benefit-event" title="Yang Kamu Dapatkan" icon={GiftIcon}>
      <ul className="grid gap-3 sm:grid-cols-2">
        {benefits.map((benefit) => (
          <li key={benefit} className="flex items-start gap-3">
            <CheckCircleIcon
              weight="fill"
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0 text-[var(--brand-green-ink)]"
            />
            <span className="text-sm leading-relaxed text-foreground/90 sm:text-base">
              {benefit}
            </span>
          </li>
        ))}
      </ul>
    </SectionCard>
  )
}

export function SpeakersSection({ event }: { event: EventItem }) {
  const speakers = event.speakers ?? []

  // A finished event with no recorded speakers has nothing useful to show.
  if (speakers.length === 0 && event.status === "completed") return null

  return (
    <SectionCard id="pemateri" title="Pemateri" icon={MicrophoneStageIcon}>
      {speakers.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2">
          {speakers.map((speaker) => (
            <li
              key={speaker.name}
              className={
                speaker.username
                  ? "group relative flex items-start gap-4 rounded-lg border border-[var(--glass-hairline)] bg-[color-mix(in_oklch,var(--card),transparent_45%)] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[color-mix(in_oklch,var(--card),transparent_20%)] has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring"
                  : "flex items-start gap-4 rounded-lg border border-[var(--glass-hairline)] bg-[color-mix(in_oklch,var(--card),transparent_45%)] p-4"
              }
            >
              <MemberAvatar
                name={speaker.name}
                image={speaker.image ?? null}
                className="size-14 text-lg"
              />
              <div className="min-w-0">
                <h3 className="text-base leading-snug font-bold">
                  {speaker.username ? (
                    <Link
                      href={`/profile/${speaker.username}`}
                      className="transition-colors outline-none group-hover:text-[var(--brand-green-ink)] after:absolute after:inset-0 after:rounded-lg"
                    >
                      {speaker.name}
                    </Link>
                  ) : (
                    speaker.name
                  )}
                </h3>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {speaker.role}
                </p>
                {speaker.topic ? (
                  <p className="mt-2 text-sm leading-relaxed text-foreground/85">
                    <span className="font-semibold">Topik:</span>{" "}
                    {speaker.topic}
                  </p>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex items-start gap-4 rounded-lg border border-dashed border-[var(--input)] p-5">
          <MicrophoneStageIcon
            weight="duotone"
            aria-hidden="true"
            className="mt-0.5 size-6 shrink-0 text-[var(--brand-orange-ink)]"
          />
          <div>
            <p className="font-semibold">Pemateri akan diumumkan</p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Daftar pemateri belum final. Pantau{" "}
              <a
                href={site.joinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-sm font-semibold text-[var(--brand-green-ink)] underline underline-offset-4 hover:text-[var(--brand-orange-ink)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                grup Telegram PasuruanDev
              </a>{" "}
              untuk informasi terbaru.
            </p>
          </div>
        </div>
      )}
    </SectionCard>
  )
}

export function AgendaSection({
  agenda,
}: {
  agenda: NonNullable<EventItem["agenda"]>
}) {
  return (
    <SectionCard id="agenda" title="Agenda" icon={ListChecksIcon}>
      <ol>
        {agenda.map((item) => (
          <li
            key={`${item.time}-${item.title}`}
            className="group/item relative pb-6 pl-8 last:pb-0"
          >
            <span
              aria-hidden="true"
              className="absolute top-1.5 left-0 size-3.5 rounded-full border-2 border-[var(--brand-green)] bg-background"
            />
            <span
              aria-hidden="true"
              className="absolute top-5 bottom-0 left-[6px] w-px bg-[var(--input)] group-last/item:hidden"
            />
            <p className="text-sm font-semibold text-[var(--brand-orange-ink)] tabular-nums">
              {item.time}
            </p>
            <p className="mt-0.5 font-semibold">{item.title}</p>
            {item.description ? (
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            ) : null}
          </li>
        ))}
      </ol>
    </SectionCard>
  )
}

export function NotesSection({ notes }: { notes: string[] }) {
  return (
    <SectionCard id="catatan" title="Catatan" icon={ClipboardTextIcon}>
      <ul className="flex flex-col gap-3">
        {notes.map((note) => (
          <li key={note} className="flex items-start gap-3">
            <InfoIcon
              weight="bold"
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0 text-[var(--brand-orange-ink)]"
            />
            <span className="text-sm leading-relaxed text-foreground/90 sm:text-base">
              {note}
            </span>
          </li>
        ))}
      </ul>
    </SectionCard>
  )
}

export function PartnersSection({
  partners,
}: {
  partners: NonNullable<EventItem["partners"]>
}) {
  return (
    <SectionCard id="mitra" title="Mitra dan Sponsor" icon={HandshakeIcon}>
      <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
        {partners.map((group) => (
          <div key={group.label}>
            <dt className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
              {group.label}
            </dt>
            <dd className="mt-1.5 text-sm leading-relaxed font-medium text-foreground/90">
              {group.names.join(" · ")}
            </dd>
          </div>
        ))}
      </dl>
    </SectionCard>
  )
}
