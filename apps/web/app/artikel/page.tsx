import type { Metadata } from "next"
import Link from "next/link"
import { CaretRightIcon } from "@phosphor-icons/react/ssr"

import { site } from "@/app/_data/content"
import { JoinCta } from "@/components/join-cta"
import { Container, Eyebrow } from "@/components/primitives"
import { SiteShell } from "@/components/site-shell"
import { fetchPublicArticlesCatalog } from "@/lib/articles"
import { ArticleExplorer } from "./_components/article-explorer"

const title = "Artikel · PasuruanDev"
const description =
  "Kumpulan artikel, catatan teknis, dan tulisan dari member PasuruanDev."

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: site.articlesUrl },
  openGraph: {
    type: "website",
    siteName: "PasuruanDev",
    locale: "id_ID",
    title,
    description,
    url: site.articlesUrl,
  },
}

const breadcrumbLink =
  "rounded-sm transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"

export const revalidate = 60

export default async function ArtikelPage() {
  const { categories, articles } = await fetchPublicArticlesCatalog()

  return (
    <SiteShell onLanding={false}>
      <section
        aria-labelledby="artikel-title"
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
                Artikel
              </li>
            </ol>
          </nav>

          <header className="flex max-w-2xl flex-col gap-4">
            <Eyebrow>Artikel</Eyebrow>
            <h1
              id="artikel-title"
              className="text-3xl leading-[1.1] font-extrabold sm:text-4xl lg:text-5xl"
            >
              Tulisan & Catatan{" "}
              <span className="gradient-text">Dari Member</span>
            </h1>
            <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
              Kumpulan tulisan, rangkuman belajar, dan pengalaman teknis yang
              dibagikan oleh member PasuruanDev.
            </p>
          </header>

          <ArticleExplorer categories={categories} articles={articles} />

          <p className="glass mx-auto rounded-lg px-4 py-3 text-center text-sm text-muted-foreground">
            Punya tulisan atau catatan menarik?{" "}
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
