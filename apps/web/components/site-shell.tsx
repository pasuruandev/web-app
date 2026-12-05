import { navItems, resolveNavHref, site } from "@/app/_data/content"
import { Footer } from "./footer"
import { Navbar } from "./navbar"

/**
 * Page chrome shared by every page: gradient background, skip link, navbar and
 * footer. Pass `onLanding={false}` on inner pages so in-page anchors such as
 * "#event" resolve to "/#event".
 */
export function SiteShell({
  children,
  onLanding = true,
}: {
  children: React.ReactNode
  onLanding?: boolean
}) {
  const base = onLanding ? "" : "/"
  const items = navItems.map((item) => ({
    ...item,
    href: resolveNavHref(item.href, base),
  }))

  return (
    <div className="landing relative min-h-svh bg-background text-foreground">
      {/* Green gradient + grain background behind everything */}
      <div aria-hidden="true" className="aurora" />

      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        Langsung ke konten
      </a>

      <div className="relative z-10">
        <Navbar
          items={items}
          homeHref={onLanding ? "#home" : "/"}
          cta={{ label: "Gabung Komunitas", href: site.signInUrl }}
        />
        <main id="konten">{children}</main>
        <Footer linkBase={base} />
      </div>
    </div>
  )
}
