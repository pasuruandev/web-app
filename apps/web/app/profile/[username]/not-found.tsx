import type { Metadata } from "next"

import { ButtonPrimary, Container, Eyebrow } from "@/components/primitives"
import { SiteShell } from "@/components/site-shell"

export const metadata: Metadata = {
  title: "Profil tidak ditemukan · PasuruanDev",
}

/** Shown by `notFound()` in `page.tsx`: no member has this username. */
export default function ProfileNotFound() {
  return (
    <SiteShell onLanding={false}>
      <section
        aria-labelledby="profil-tidak-ditemukan"
        className="pt-16 pb-24 sm:pt-24"
      >
        <Container className="flex flex-col items-center gap-5 text-center">
          <Eyebrow>404</Eyebrow>
          <h1
            id="profil-tidak-ditemukan"
            className="text-3xl leading-[1.1] font-extrabold sm:text-4xl"
          >
            Profil tidak ditemukan
          </h1>
          <p className="max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
            Tidak ada anggota dengan username ini. Periksa lagi penulisannya,
            atau username-nya mungkin sudah diganti.
          </p>
          <ButtonPrimary href="/" size="lg">
            Kembali ke Beranda
          </ButtonPrimary>
        </Container>
      </section>
    </SiteShell>
  )
}
