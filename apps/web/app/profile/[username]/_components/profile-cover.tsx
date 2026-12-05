import { Logo } from "@/components/primitives"

/**
 * Banner on top of a public profile: the membership card's look (deep green,
 * warm orange corner, dot grid, rings) stretched into a cover, with the white
 * PasuruanDev logo top left and a "Community Member" pill top right. Purely
 * decorative. Colours are fixed, not themed, so the white text keeps its
 * contrast in both light and dark mode.
 *
 * The avatar overlaps its bottom edge, so keep the bottom free of content.
 */
export function ProfileCover() {
  return (
    <div
      aria-hidden="true"
      className="relative h-44 overflow-hidden rounded-[1.75rem] bg-[linear-gradient(145deg,#0a3a20,#14632f_55%,#2f7d2a)] text-white shadow-[0_30px_60px_-30px_rgb(10_58_32/0.7)] ring-1 ring-white/25 ring-inset sm:h-56 lg:h-64"
    >
      {/* Warm glow bottom right, lime glow top left */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_100%_100%,rgb(249_115_22/0.7),transparent_55%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_0%_0%,rgb(190_242_100/0.3),transparent_48%)]" />

      {/* Dot grid, fading toward the bottom right */}
      <div className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.22)_1px,transparent_1px)] [mask-image:linear-gradient(to_bottom_right,black,transparent_75%)] bg-[length:22px_22px]" />

      {/* Concentric rings, top right */}
      <svg
        viewBox="0 0 200 200"
        fill="none"
        stroke="white"
        strokeOpacity="0.16"
        className="absolute -top-24 -right-20 w-80 sm:w-[26rem]"
      >
        <circle cx="100" cy="100" r="22" />
        <circle cx="100" cy="100" r="44" />
        <circle cx="100" cy="100" r="66" />
        <circle cx="100" cy="100" r="88" />
      </svg>

      {/* Static gloss */}
      <div className="absolute inset-0 bg-[linear-gradient(115deg,rgb(255_255_255/0.1),transparent_42%)]" />

      {/* `flex-wrap` + `ml-auto`: on a very narrow phone the pill drops to its
          own line, right-aligned, instead of squeezing the logo. */}
      <div className="relative flex flex-wrap items-start justify-between gap-x-3 gap-y-2 p-5 sm:p-7">
        <Logo tone="light" markClassName="h-5 sm:h-7" />
        <span className="ml-auto rounded-full bg-black/25 px-3 py-1.5 text-[0.65rem] leading-none font-semibold tracking-[0.14em] whitespace-nowrap uppercase backdrop-blur-sm sm:text-xs sm:tracking-[0.2em]">
          Community Member
        </span>
      </div>
    </div>
  )
}
