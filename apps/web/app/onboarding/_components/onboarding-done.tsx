"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRightIcon, CheckCircleIcon } from "@phosphor-icons/react"
import { site } from "@/app/_data/content"
import { ButtonPrimaryLink, IconTile } from "@/components/primitives"
import { glassActionClass } from "./action-styles"

/** Shown once both steps are done. `name` is the name the member entered. */
export function OnboardingDone({ name }: { name: string }) {
  const headingRef = React.useRef<HTMLHeadingElement>(null)
  const firstName = name.split(/\s+/)[0]

  // The form that had focus is gone, so move focus to what replaced it.
  React.useEffect(() => {
    headingRef.current?.focus()
  }, [])

  return (
    <div className="flex flex-col items-center gap-6 py-4 text-center motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 sm:py-8">
      <IconTile className="size-16 rounded-full">
        <CheckCircleIcon weight="duotone" className="size-9" />
      </IconTile>
      <div className="flex max-w-md flex-col gap-2">
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="text-2xl font-extrabold outline-none"
        >
          Profilmu sudah siap, {firstName}!
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Selamat bergabung di PasuruanDev. Kamu bisa mengubah data ini kapan
          saja lewat halaman profil.
        </p>
      </div>
      <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        <ButtonPrimaryLink href={site.memberUrl} className="px-6">
          Masuk ke Area Member
          <ArrowRightIcon weight="bold" aria-hidden="true" className="size-4" />
        </ButtonPrimaryLink>
        <Link href="/" className={glassActionClass}>
          Ke Beranda
        </Link>
      </div>
    </div>
  )
}
