/**
 * Class names for the onboarding's secondary buttons and links. Shared
 * because both the wizard (`<button>`) and the finish screen (`<Link>`) need
 * them. The green primary action is `ButtonPrimaryButton` / `ButtonPrimaryLink`
 * in `@/components/primitives`.
 */
const actionBase =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-px disabled:pointer-events-none disabled:opacity-60"

/**
 * Frosted glass: back and other secondary actions. `.glass` has a white
 * border, which vanishes on the white card, so the border is set explicitly.
 */
export const glassActionClass = `${actionBase} glass border-input text-foreground hover:bg-[var(--glass-bg-strong)]`
