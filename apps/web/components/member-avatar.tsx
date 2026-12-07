"use client"

import * as React from "react"
import Image from "next/image"
import { cn } from "@workspace/ui/lib/utils"

/** "Rahmat Ramadhan Putra" -> "RR". Falls back to "?" for an empty name. */
function getInitials(name: string) {
  const letters = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
  return letters.toUpperCase() || "?"
}

/**
 * Google profile photo, or the member's initials when there is no photo or
 * it fails to load. Decorative: always shown next to the member's name.
 * `className` sets the size and the initials' text size, e.g.
 * "size-10 text-sm".
 */
export function MemberAvatar({
  name,
  image,
  className,
}: {
  name: string
  image: string | null
  className?: string
}) {
  const [failed, setFailed] = React.useState(false)

  React.useEffect(() => {
    setFailed(false)
  }, [image])

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[image:linear-gradient(135deg,var(--brand-green-strong),var(--brand-orange-strong))] font-bold text-white",
        className
      )}
    >
      {image && !failed ? (
        <Image
          src={image}
          alt=""
          width={96}
          height={96}
          onError={() => setFailed(true)}
          className="size-full object-cover"
        />
      ) : (
        getInitials(name)
      )}
    </span>
  )
}
