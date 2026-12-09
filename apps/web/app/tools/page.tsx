import type { Metadata } from "next"
import Link from "next/link"
import { CaretRightIcon } from "@phosphor-icons/react/ssr"

import { site } from "@/app/_data/content"
import { JoinCta } from "@/components/join-cta"
import { Container, Eyebrow } from "@/components/primitives"
import { SiteShell } from "@/components/site-shell"
import { fetchPublicToolsCatalog } from "@/lib/tools"
import { ToolExplorer } from "./_components/tool-explorer"

const title = "Open Source Tools · PasuruanDev"
const description =
  "Rekomendasi tools open source yang sudah teruji dari member PasuruanDev, untuk development, database, desain, DevOps, data & AI, dan produktivitas."

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: site.toolsUrl },
  openGraph: {
    type: "website",
    siteName: "PasuruanDev",
    locale: "id_ID",
    title,
    description,
    url: site.toolsUrl,
  },
}

const breadcrumbLink =
  "rounded-sm transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"

export const revalidate = 300

export default async function ToolsPage() {
  const { categories, tools } = await fetchPublicToolsCatalog()

  return (
    <SiteShell onLanding={false}>
      <section
        aria-labelledby="tools-title"
        className="pt-8 pb-16 sm:pt-10 sm:pb-20"
      >
        <Container className="flex flex-col gap-10">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
              <li>
                <Link href="/" className={breadcrumbLink}>
                  Beranda
                </Link>
              </li>
              <li aria-hidden="true">
                <CaretRightIcon weight="bold" className="size-3" />
              </li>
              <li
                aria-current="page"
                className="font-medium text-foreground/80"
              >
                Open Source Tools
              </li>
            </ol>
          </nav>

          <header className="flex max-w-2xl flex-col gap-4">
            <Eyebrow>Open Source Tools</Eyebrow>
            <h1
              id="tools-title"
              className="text-3xl leading-[1.1] font-extrabold sm:text-4xl lg:text-5xl"
            >
              Tools Open Source{" "}
              <span className="gradient-text">Pilihan Member</span>
            </h1>
            <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
              Daftar tools open source yang sudah teruji dan dipakai member
              PasuruanDev. Cari berdasarkan nama atau kebutuhan, lalu saring per
              kategori.
            </p>
          </header>

          <ToolExplorer categories={categories} tools={tools} />

          <p className="glass mx-auto rounded-lg px-4 py-3 text-center text-sm text-muted-foreground">
            Punya tools open source andalan?{" "}
            <a
              href={site.joinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-sm font-semibold text-[var(--brand-green-ink)] underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Bagikan di kanal komunitas
              <span className="sr-only"> (buka di tab baru)</span>
            </a>
          </p>
        </Container>
      </section>

      <JoinCta eventsHref="/#event" />
    </SiteShell>
  )
}
