import { StarIcon } from "@phosphor-icons/react/ssr"

import { site } from "@/app/_data/content"
import { BrandWatermark, Logo } from "./primitives"

/**
 * Decorative membership card illustration.
 *
 * Purely visual (aria-hidden). By default the name is a placeholder that
 * invites the visitor to claim their own card; the member area passes the real
 * `name` and `badge`, and shows the same details as text next to the card.
 * Colours are fixed rather than themed so the white text keeps its contrast in
 * both light and dark mode.
 *
 * All sizes use container-query units (cqw), so the card scales as one piece
 * instead of cramping its content on narrow screens.
 */
/**
 * The front face of the membership card, using container-query units (cqw) so
 * it scales proportionally at any width (both in the panel and enlarged popup).
 */
export function MembershipCardFace({
  name = "Nama Kamu",
  badge = "Sejak 2017",
  isMentor = false,
  hoverEffect = true,
}: {
  name?: string
  badge?: string
  isMentor?: boolean
  hoverEffect?: boolean
}) {
  return (
    <div
      data-member-card-face
      className={`[container-type:inline-size] relative aspect-[1.586] overflow-hidden rounded-[1.1rem] bg-[linear-gradient(145deg,#0a3a20,#14632f_55%,#2f7d2a)] text-white shadow-[0_30px_60px_-24px_rgb(10_58_32/0.75)] ring-1 ring-white/25 transition-transform duration-500 ease-out ring-inset ${
        hoverEffect
          ? "motion-safe:group-hover:[transform:rotateX(5deg)_rotateY(-8deg)_scale(1.02)]"
          : ""
      }`}
    >
      {/* Warm glow in the corner, keeps text areas dark */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_100%_100%,rgb(249_115_22/0.75),transparent_52%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_0%_0%,rgb(190_242_100/0.28),transparent_45%)]" />

      {/* Dot grid, fading toward the bottom right */}
      <div className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.22)_1px,transparent_1px)] [mask-image:linear-gradient(to_bottom_right,black,transparent_75%)] bg-[length:5cqw_5cqw]" />

      {/* Brand mark watermark */}
      <BrandWatermark className="absolute -right-[10cqw] -bottom-[16cqw] w-[58cqw]" />

      {/* Static gloss */}
      <div className="absolute inset-0 bg-[linear-gradient(115deg,rgb(255_255_255/0.1),transparent_42%)]" />

      {/* Sweeping sheen on hover */}
      {hoverEffect ? (
        <div className="absolute inset-0 -translate-x-full bg-[linear-gradient(110deg,transparent_32%,rgb(255_255_255/0.32)_50%,transparent_68%)] transition-transform duration-1000 ease-out motion-safe:group-hover:translate-x-full" />
      ) : null}

      {/* Content */}
      <div className="relative flex h-full flex-col justify-between p-[6.5cqw]">
        <div className="flex items-start justify-between">
          <Logo tone="light" markClassName="h-[8cqw]" />
          {isMentor ? (
            <span className="inline-flex items-center gap-[1.2cqw] rounded-full bg-[image:linear-gradient(135deg,#f59e0b,#ea580c)] px-[2.8cqw] py-[1.1cqw] text-[2.8cqw] leading-none font-bold tracking-[0.18em] text-white shadow-sm shadow-orange-500/30">
              <StarIcon
                weight="fill"
                aria-hidden="true"
                className="size-[3.2cqw] shrink-0"
              />
              MENTOR
            </span>
          ) : (
            <span className="pt-[0.8cqw] text-[3cqw] font-semibold tracking-[0.32em] text-white/90">
              MEMBER
            </span>
          )}
        </div>

        <div className="flex items-end justify-between gap-[3cqw]">
          <div className="min-w-0">
            <p className="line-clamp-2 text-[6.4cqw] leading-none font-bold tracking-tight">
              {name}
            </p>
            <p className="mt-[1.6cqw] truncate text-[3.1cqw] leading-none text-white/80">
              {site.tagline}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-black/25 px-[3cqw] py-[1.4cqw] text-[3cqw] leading-none font-semibold tracking-wide backdrop-blur-sm">
            {badge}
          </span>
        </div>
      </div>
    </div>
  )
}

export function MembershipCard({
  name = "Nama Kamu",
  badge = "Sejak 2017",
  isMentor = false,
}: {
  name?: string
  badge?: string
  isMentor?: boolean
}) {
  return (
    <div
      aria-hidden="true"
      className="group relative mx-auto w-full max-w-[21rem] px-2 py-4 [perspective:1100px]"
    >
      {/* Cards stacked behind; they fan out slightly on hover */}
      <div className="absolute inset-x-2 inset-y-4 -rotate-6 rounded-[1.1rem] bg-[linear-gradient(135deg,#fdba74,#ea580c)] opacity-90 shadow-[0_20px_40px_-20px_rgb(194_65_12/0.6)] transition-transform duration-500 ease-out motion-safe:group-hover:-rotate-[9deg]" />
      <div className="absolute inset-x-2 inset-y-4 rotate-3 rounded-[1.1rem] bg-[linear-gradient(135deg,#bef264,#4ade80)] opacity-90 shadow-[0_20px_40px_-20px_rgb(21_128_61/0.55)] transition-transform duration-500 ease-out motion-safe:group-hover:rotate-[5deg]" />

      <div className="member-card-float relative">
        <MembershipCardFace name={name} badge={badge} isMentor={isMentor} />
      </div>
    </div>
  )
}
