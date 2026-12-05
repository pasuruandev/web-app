import type { Icon } from "@phosphor-icons/react"
import {
  ArrowUpRightIcon,
  GithubLogoIcon,
  InstagramLogoIcon,
  MediumLogoIcon,
  WhatsappLogoIcon,
} from "@phosphor-icons/react/ssr"

import { cn } from "@workspace/ui/lib/utils"

import { socials } from "@/app/_data/content"
import { IconTile } from "@/components/primitives"

type MemberCommunityLink = {
  label: string
  handle: string
  badge?: string
  href: string
  icon: Icon
}

const socialIcons: Record<string, Icon> = {
  Instagram: InstagramLogoIcon,
  GitHub: GithubLogoIcon,
  Medium: MediumLogoIcon,
}

/**
 * Community channels shown specifically in the member dashboard.
 * Telegram remains available in the public site's shared social links, but
 * the member dashboard promotes the WhatsApp community instead.
 *
 * TODO: Replace the placeholder invite with the official WhatsApp Community
 * URL when it is available.
 */
const memberCommunityLinks: MemberCommunityLink[] = [
  {
    label: "WhatsApp Community",
    handle: "Komunitas PasuruanDev",
    badge: "Aktif Diskusi",
    href: "https://chat.whatsapp.com/",
    icon: WhatsappLogoIcon,
  },
  ...socials
    .filter((social) => social.label !== "Telegram")
    .map((social) => ({
      ...social,
      icon: socialIcons[social.label] as Icon,
    })),
]

/** Community channels available from the member dashboard. */
export function CommunityLinks() {
  return (
    <section aria-labelledby="komunitas-title">
      <h2 id="komunitas-title" className="text-xl font-extrabold">
        Terhubung dengan Komunitas
      </h2>
      <ul className="mt-4 grid items-stretch gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {memberCommunityLinks.map((social) => {
          const SocialIcon = social.icon
          return (
            <li key={social.label} className="flex">
              <a
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  "glass group flex h-full flex-1 items-center gap-3 rounded-lg p-4 transition-colors outline-none hover:bg-[var(--glass-bg-strong)] focus-visible:ring-2 focus-visible:ring-ring",
                  social.label === "WhatsApp Community" &&
                    "bg-[image:linear-gradient(135deg,color-mix(in_oklch,var(--brand-green),transparent_86%),color-mix(in_oklch,var(--brand-green-strong),transparent_93%))] ring-1 ring-[color-mix(in_oklch,var(--brand-green),transparent_72%)]"
                )}
              >
                <IconTile className="size-11">
                  <SocialIcon weight="duotone" className="size-6" />
                </IconTile>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold">
                    {social.label}
                  </span>
                  {social.badge ? (
                    <span className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-full border border-[color-mix(in_oklch,var(--brand-green),transparent_68%)] bg-[color-mix(in_oklch,var(--brand-green),transparent_88%)] px-2 py-0.5 text-[0.65rem] leading-none font-bold tracking-wide text-[var(--brand-green-ink)] shadow-[0_3px_10px_-5px_rgb(21_128_61/0.7)]">
                      <span
                        aria-hidden="true"
                        className="size-1.5 rounded-full bg-[var(--brand-green-strong)] motion-safe:animate-pulse motion-reduce:animate-none"
                      />
                      {social.badge}
                    </span>
                  ) : (
                    <span className="block truncate text-xs text-muted-foreground">
                      {social.handle}
                    </span>
                  )}
                </span>
                <ArrowUpRightIcon
                  weight="bold"
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                />
                <span className="sr-only">(buka di tab baru)</span>
              </a>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
