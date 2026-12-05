import { CheckIcon } from "@phosphor-icons/react/ssr"
import { cn } from "@workspace/ui/lib/utils"

export const onboardingSteps = [
  { label: "Data Profil" },
  { label: "Sosial Media" },
] as const

/**
 * Progress through the onboarding. `current` is 1-based. The step in progress
 * gets `aria-current="step"`, finished steps show a check and are announced
 * as done, so progress never depends on color alone.
 */
export function Stepper({ current }: { current: number }) {
  return (
    <ol aria-label="Langkah onboarding" className="flex items-center gap-3">
      {onboardingSteps.map((step, index) => {
        const number = index + 1
        const done = number < current
        const active = number === current
        const isLast = number === onboardingSteps.length
        return (
          <li
            key={step.label}
            aria-current={active ? "step" : undefined}
            className={cn("flex items-center gap-3", !isLast && "flex-1")}
          >
            <span
              aria-hidden="true"
              className={cn(
                "inline-flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-bold transition-colors",
                done && "border-transparent bg-primary text-primary-foreground",
                active &&
                  "border-transparent bg-[image:linear-gradient(100deg,var(--brand-green-strong),var(--brand-green))] text-white shadow-[0_8px_20px_-8px_rgb(21_128_61/0.7)]",
                !done &&
                  !active &&
                  "border-input bg-background/60 text-muted-foreground"
              )}
            >
              {done ? <CheckIcon weight="bold" className="size-4" /> : number}
            </span>
            <span
              className={cn(
                "text-sm font-semibold",
                active ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {step.label}
              {done ? <span className="sr-only"> (selesai)</span> : null}
            </span>
            {!isLast ? (
              <span
                aria-hidden="true"
                className={cn(
                  "h-px min-w-4 flex-1 transition-colors",
                  done ? "bg-primary" : "bg-border"
                )}
              />
            ) : null}
          </li>
        )
      })}
    </ol>
  )
}
