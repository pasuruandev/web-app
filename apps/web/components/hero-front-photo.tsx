"use client"

import * as React from "react"
import Image, { type StaticImageData } from "next/image"
import { cn } from "@workspace/ui/lib/utils"

import photoLaunching from "@/assets/pasuruandev/meetup-1-launching.webp"
import photoSharing from "@/assets/pasuruandev/sharing-session.webp"
import photoWorkshop from "@/assets/pasuruandev/workshop-praktik.webp"

type Shot = { image: StaticImageData; alt: string }

// Only the photos already shown across the hero stack.
const shots: Shot[] = [
  {
    image: photoLaunching,
    alt: "Foto bersama puluhan peserta pada meetup dan launching PasuruanDev.",
  },
  {
    image: photoWorkshop,
    alt: "Mentor membantu peserta mengerjakan materi di laptop saat workshop.",
  },
  {
    image: photoSharing,
    alt: "Peserta menyimak presentasi saat sharing session komunitas.",
  },
]

const INTERVAL = 2000

function usePrefersReducedMotion() {
  const [reduced, setReduced] = React.useState(false)
  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setReduced(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])
  return reduced
}

export function HeroFrontPhoto() {
  const [index, setIndex] = React.useState(0)
  const [paused, setPaused] = React.useState(false)
  const reduced = usePrefersReducedMotion()

  // Alternate automatically unless paused, hidden, or motion is reduced.
  React.useEffect(() => {
    if (paused || reduced || shots.length <= 1) return
    const id = window.setInterval(
      () => setIndex((i) => (i + 1) % shots.length),
      INTERVAL
    )
    return () => window.clearInterval(id)
  }, [paused, reduced])

  const go = (i: number) =>
    setIndex(((i % shots.length) + shots.length) % shots.length)

  return (
    <figure
      className="glass absolute top-1/2 left-1/2 w-[66%] -translate-x-1/2 -translate-y-1/2 rotate-2 overflow-hidden rounded-lg p-2 shadow-[0_30px_60px_-24px_rgb(15_60_30/0.5)]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-[color-mix(in_oklch,var(--brand-green),transparent_88%)]">
        {shots.map((shot, i) => {
          const active = i === index
          return (
            <Image
              key={shot.image.src}
              src={shot.image}
              alt={active ? shot.alt : ""}
              aria-hidden={!active}
              fill
              priority={i === 0}
              sizes="(min-width: 1024px) 30vw, 60vw"
              className={cn(
                "object-cover",
                reduced
                  ? active
                    ? "opacity-100"
                    : "opacity-0"
                  : cn(
                      "transition-[opacity,transform] duration-700 ease-out",
                      active ? "scale-105 opacity-100" : "scale-100 opacity-0"
                    )
              )}
            />
          )
        })}

        {/* Click anywhere on the photo to advance */}
        <button
          type="button"
          onClick={() => go(index + 1)}
          aria-label="Tampilkan foto kegiatan berikutnya"
          className="absolute inset-0 z-10 cursor-pointer rounded-sm focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none focus-visible:ring-inset"
        />

        {/* Dots: jump to a specific photo */}
        <div
          className="absolute inset-x-0 bottom-2.5 z-20 flex justify-center gap-1.5"
          role="group"
          aria-label="Pilih foto kegiatan"
        >
          {shots.map((shot, i) => {
            const active = i === index
            return (
              <button
                key={shot.image.src}
                type="button"
                onClick={() => go(i)}
                aria-label={`Tampilkan foto ${i + 1} dari ${shots.length}`}
                aria-current={active}
                className={cn(
                  "h-2 rounded-full border border-white/40 transition-all duration-300 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  active ? "w-6 bg-white" : "w-2 bg-white/55 hover:bg-white/80"
                )}
              />
            )
          })}
        </div>
      </div>
    </figure>
  )
}
