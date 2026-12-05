import * as React from "react"
import { CaretDownIcon, WarningCircleIcon } from "@phosphor-icons/react/ssr"
import { cn } from "@workspace/ui/lib/utils"

const fieldBase =
  "w-full rounded-md border bg-background/60 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/50"

/** Class names for a text input or textarea, with the error state applied. */
export function fieldClassName(hasError: boolean, className?: string) {
  return cn(
    fieldBase,
    hasError
      ? "border-destructive focus-visible:border-destructive"
      : "border-input focus-visible:border-ring",
    className
  )
}

/**
 * The `aria-describedby` value for the control inside a `Field`. `Field`
 * renders its message under `${id}-error` or `${id}-hint`, so the control
 * must point at whichever one is on screen.
 */
export function describedBy(
  id: string,
  { error, hint }: { error?: string; hint?: string }
) {
  if (error) return `${id}-error`
  if (hint) return `${id}-hint`
  return undefined
}

/**
 * Label, control (via `children`) and its error or hint message. The caller
 * puts `id`, `aria-invalid` and `aria-describedby` (see `describedBy`) on the
 * control itself.
 */
export function Field({
  id,
  label,
  required = false,
  error,
  hint,
  className,
  children,
}: {
  id: string
  label: string
  required?: boolean
  error?: string
  hint?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
        {required ? (
          <span aria-hidden="true" className="ml-0.5 text-destructive">
            *
          </span>
        ) : null}
      </label>
      {children}
      {error ? (
        <p
          id={`${id}-error`}
          className="flex items-start gap-1.5 text-xs text-destructive"
        >
          <WarningCircleIcon
            weight="bold"
            aria-hidden="true"
            className="mt-0.5 size-3.5 shrink-0"
          />
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

/**
 * A native `<select>` styled like the text inputs, with a fixed list of
 * options and a placeholder shown until one is picked. Native, so it keeps
 * the keyboard and screen reader behaviour browsers already give `<select>`
 * for free.
 */
export function SelectField({
  id,
  value,
  onChange,
  options,
  placeholder,
  required = false,
  disabled = false,
  error,
  hint,
}: {
  id: string
  value: string
  onChange: (value: string) => void
  /** Plain strings use the text as both value and label. */
  options: readonly (string | { value: string; label: string })[]
  placeholder: string
  required?: boolean
  disabled?: boolean
  error?: string
  hint?: string
}) {
  return (
    <div className="relative">
      <select
        id={id}
        name={id}
        required={required}
        disabled={disabled}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={!!error}
        aria-describedby={describedBy(id, { error, hint })}
        className={cn(
          fieldClassName(
            !!error,
            "appearance-none pr-9 disabled:cursor-not-allowed disabled:opacity-60"
          ),
          !value && "text-muted-foreground/60"
        )}
      >
        {/* Disabled, so it is skipped once a real option is picked. */}
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => {
          const { value: optionValue, label } =
            typeof option === "string"
              ? { value: option, label: option }
              : option
          return (
            <option
              key={optionValue}
              value={optionValue}
              className="text-foreground"
            >
              {label}
            </option>
          )
        })}
      </select>
      <CaretDownIcon
        weight="bold"
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3.5 size-3.5 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  )
}
