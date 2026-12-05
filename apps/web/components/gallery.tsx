import { ArrowRightIcon } from "@phosphor-icons/react/ssr"

import { gallery } from "@/app/_data/content"
import { GalleryGrid } from "./gallery-grid"
import { ButtonGlass, Container, SectionHeading } from "./primitives"

export function Gallery() {
  return (
    <section
      id="galeri"
      aria-labelledby="galeri-title"
      className="scroll-mt-24 py-16 sm:py-20"
    >
      <Container className="flex flex-col gap-10">
        <SectionHeading
          id="galeri-title"
          eyebrow="Galeri"
          title="Cerita dari Setiap Kegiatan"
          description="Lihat berbagai momen kebersamaan, pembelajaran, dan kolaborasi yang telah berlangsung bersama komunitas PasuruanDev."
        />

        <div data-reveal>
          <GalleryGrid items={gallery} />
        </div>

        <div className="flex justify-center">
          <ButtonGlass href="#galeri">
            Lihat Semua Kegiatan
            <ArrowRightIcon weight="bold" className="size-4" />
          </ButtonGlass>
        </div>
      </Container>
    </section>
  )
}
