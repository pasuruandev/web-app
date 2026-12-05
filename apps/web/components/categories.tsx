import { techCategories } from "@/app/_data/content"
import { Container, GlassCard, IconTile, SectionHeading } from "./primitives"

export function Categories() {
  return (
    <section
      id="bidang"
      aria-labelledby="bidang-title"
      className="scroll-mt-24 py-16 sm:py-20"
    >
      <Container className="flex flex-col gap-10">
        <SectionHeading
          id="bidang-title"
          eyebrow="Bidang Kategori"
          title="Temukan Bidang Teknologi yang Kamu Minati"
          description="PasuruanDev menjadi tempat berkumpulnya individu dengan berbagai minat dan keahlian dalam dunia teknologi."
        />

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {techCategories.map((category) => (
            <GlassCard
              key={category.title}
              data-reveal
              className="group flex flex-col gap-4 p-6 transition-transform duration-200 hover:-translate-y-1"
            >
              <IconTile className="size-14">
                <category.icon weight="duotone" className="size-7" />
              </IconTile>

              <div className="flex flex-col gap-1.5">
                <h3 className="text-lg font-bold">{category.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {category.description}
                </p>
              </div>

              <ul className="mt-auto flex flex-wrap gap-2 pt-1">
                {category.topics.map((topic) => (
                  <li key={topic}>
                    <span className="chip inline-flex rounded-full px-2.5 py-1 text-xs font-medium text-foreground/75">
                      {topic}
                    </span>
                  </li>
                ))}
              </ul>
            </GlassCard>
          ))}
        </div>

        <p
          data-reveal
          className="glass mx-auto rounded-lg px-4 py-3 text-center text-sm text-muted-foreground"
        >
          Bidang kategori dapat disesuaikan dengan minat dan aktivitas anggota
          komunitas.
        </p>
      </Container>
    </section>
  )
}
