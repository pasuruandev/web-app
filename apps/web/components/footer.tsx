import type { Icon } from "@phosphor-icons/react"
import {
  EnvelopeSimpleIcon,
  GithubLogoIcon,
  InstagramLogoIcon,
  MapPinIcon,
  MediumLogoIcon,
  TelegramLogoIcon,
} from "@phosphor-icons/react/ssr"
import { navItems, resolveNavHref, site, socials } from "@/app/_data/content"
import { Container, Logo, Wordmark } from "./primitives"
const socialIcons: Record<string, Icon> = {
  Instagram: InstagramLogoIcon,
  Telegram: TelegramLogoIcon,
  GitHub: GithubLogoIcon,
  Medium: MediumLogoIcon,
}
const quickLinks = navItems.filter((item) => item.href !== "#home")
const linkClass =
  "text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
/** `linkBase` is "/" on pages other than the landing page, so "#event" becomes "/#event". */
export function Footer({ linkBase = "" }: { linkBase?: string }) {
  return (
    <footer className="relative mt-8 overflow-hidden border-t border-[var(--glass-hairline)]">
      <Container className="pt-14 sm:pt-16">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr] lg:gap-16">
          {/* Community info */}
          <div className="flex flex-col gap-5 sm:col-span-2 lg:col-span-1">
            <Logo />
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              {site.description}
            </p>
            <div className="flex flex-col gap-2.5 text-sm text-muted-foreground">
              <p className="flex items-center gap-2.5">
                <MapPinIcon
                  weight="bold"
                  aria-hidden="true"
                  className="size-4 shrink-0 text-[var(--brand-green-ink)]"
                />
                {site.location}
              </p>
              <a
                href={`mailto:${site.email}`}
                className="inline-flex w-fit items-center gap-2.5 transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <EnvelopeSimpleIcon
                  weight="bold"
                  aria-hidden="true"
                  className="size-4 shrink-0 text-[var(--brand-orange-ink)]"
                />
                {site.email}
              </a>
            </div>
          </div>
          {/* Quick links */}
          <nav aria-label="Tautan cepat" className="flex flex-col gap-4">
            <h2 className="text-xs font-bold tracking-[0.14em] text-foreground uppercase">
              Navigasi
            </h2>
            <ul className="flex flex-col gap-2.5">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={resolveNavHref(link.href, linkBase)}
                    className={linkClass}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          {/* Social */}
          <div className="flex flex-col gap-4">
            <h2 className="text-xs font-bold tracking-[0.14em] text-foreground uppercase">
              Terhubung
            </h2>
            <ul className="flex flex-col gap-2.5">
              {socials.map((social) => {
                const SocialIcon = socialIcons[social.label]
                return (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      className="group inline-flex items-center gap-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                      {SocialIcon ? (
                        <SocialIcon
                          weight="fill"
                          aria-hidden="true"
                          className="size-4 shrink-0 text-[var(--brand-green-ink)] transition-colors group-hover:text-[var(--brand-orange-ink)]"
                        />
                      ) : null}
                      <span>
                        <span className="font-medium text-foreground/90">
                          {social.label}
                        </span>{" "}
                        <span className="text-xs">{social.handle}</span>
                      </span>
                    </a>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-2 border-t border-[var(--glass-hairline)] pt-6 text-sm text-muted-foreground sm:flex-row">
          <p>© 2026 PasuruanDev. All rights reserved.</p>
          <p>Dibuat dengan semangat kolaborasi komunitas.</p>
        </div>
      </Container>
      {/* Oversized wordmark, tone-on-tone and fading out toward the bottom edge.
          Decorative: the logo above already names the brand. */}
      <Container className="@container mt-6 sm:mt-8">
        <p
          aria-hidden="true"
          className="-mb-[0.06em] block [mask-image:linear-gradient(to_bottom,black_0%,transparent_95%)] text-[16.9cqw] leading-[0.8] font-extrabold tracking-[-0.05em] whitespace-nowrap text-foreground/[0.1] select-none"
        >
          <Wordmark />
        </p>
      </Container>
    </footer>
  )
}
