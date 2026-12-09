import { ArrowRightIcon } from "@phosphor-icons/react/ssr"

import { site } from "@/app/_data/content"
import { fetchFeaturedTools } from "@/lib/tools"
import { ButtonGlass, Container, SectionHeading } from "./primitives"
import { ToolCard } from "./tool-card"

/**
 * Landing page section after Events: a few recommended open source tools
 * (`featured` in the data) and a link to the full list on `/tools`.
 */
export async function OpenSourceTools() {
  const { featured, totalCount } = await fetchFeaturedTools()

  return (
    <section
      id="tools"
      aria-labelledby="tools-title"
      className="scroll-mt-24 py-16 sm:py-20"
    >
      <Container className="flex flex-col gap-10">
        <SectionHeading
          id="tools-title"
          eyebrow="Open Source Tools"
          title="Tools Open Source Pilihan Member"
          description="Rekomendasi tools open source yang sudah teruji dari member PasuruanDev, untuk belajar, bekerja, dan berkarya tanpa biaya lisensi."
        />

        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((tool) => (
            <li key={tool.name} data-reveal>
              <ToolCard tool={tool} />
            </li>
          ))}
        </ul>

        <div className="flex justify-center">
          <ButtonGlass href={site.toolsUrl}>
            Lihat Semua Tools
            <span className="sr-only"> ({totalCount} tools)</span>
            <ArrowRightIcon weight="bold" className="size-4" />
          </ButtonGlass>
        </div>
      </Container>
    </section>
  )
}
