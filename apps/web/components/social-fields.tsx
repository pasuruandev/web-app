import type { ComponentType } from "react"
import {
  GithubLogoIcon,
  InstagramLogoIcon,
  LinkedinLogoIcon,
} from "@phosphor-icons/react/ssr"
import { cn } from "@workspace/ui/lib/utils"
import { describedBy, Field } from "@/components/form-field"
import type { ProfileField, ProfileFieldsProps } from "@/lib/profile"

type SocialAccount = {
  field: ProfileField
  label: string
  icon: ComponentType<{ weight?: "duotone"; className?: string }>
  /** Shown before the input, so it is clear that only the username goes in. */
  prefix: string
}

const accounts: SocialAccount[] = [
  {
    field: "instagram",
    label: "Instagram",
    icon: InstagramLogoIcon,
    prefix: "instagram.com/",
  },
  {
    field: "github",
    label: "GitHub",
    icon: GithubLogoIcon,
    prefix: "github.com/",
  },
  {
    field: "linkedin",
    label: "LinkedIn",
    icon: LinkedinLogoIcon,
    prefix: "linkedin.com/in/",
  },
]

/** Social accounts (step 2 of onboarding, the second half of Update Profil). Every field is optional. */
export function SocialFields({ values, errors, onChange }: ProfileFieldsProps) {
  return (
    <div className="flex flex-col gap-5">
      {accounts.map(({ field, label, icon: Icon, prefix }) => {
        const error = errors[field]
        return (
          <Field key={field} id={field} label={label} error={error}>
            {/* The group draws the border and focus ring for icon, prefix and input */}
            <div
              className={cn(
                "flex items-center rounded-md border bg-background/60 transition-colors focus-within:ring-2 focus-within:ring-ring/50",
                error
                  ? "border-destructive focus-within:border-destructive"
                  : "border-input focus-within:border-ring"
              )}
            >
              <span
                aria-hidden="true"
                className="flex shrink-0 items-center gap-2 pl-3.5 text-sm text-muted-foreground"
              >
                <Icon weight="duotone" className="size-4" />
                {prefix}
              </span>
              <input
                id={field}
                name={field}
                type="text"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="namakamu"
                value={values[field]}
                onChange={(event) => onChange(field, event.target.value)}
                aria-invalid={!!error}
                aria-describedby={describedBy(field, { error })}
                className="min-w-0 flex-1 bg-transparent py-2.5 pr-3.5 pl-0.5 text-sm text-foreground outline-none placeholder:text-muted-foreground/60"
              />
            </div>
          </Field>
        )
      })}
    </div>
  )
}
