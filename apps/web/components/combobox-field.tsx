"use client"

import * as React from "react"
import { CaretDownIcon, CheckIcon } from "@phosphor-icons/react/ssr"
import { cn } from "@workspace/ui/lib/utils"
import { describedBy, fieldClassName } from "@/components/form-field"

const normalize = (text: string) => text.trim().toLowerCase()

/**
 * A select you can search: type to narrow a fixed list, then pick an option.
 * Same look and props as `SelectField`, for lists too long to scroll through.
 *
 * Follows the WAI-ARIA combobox pattern with a listbox popup. Arrow keys move
 * through the options, Enter picks, Escape closes. The value is always one of
 * `options` or "": text that matches nothing is dropped when the field loses
 * focus, so the form never holds a name that is not on the list.
 */
export function ComboboxField({
  id,
  value,
  onChange,
  options,
  placeholder,
  emptyText = "Tidak ditemukan.",
  required = false,
  disabled = false,
  error,
  hint,
}: {
  id: string
  /** The picked option, or "". */
  value: string
  onChange: (value: string) => void
  options: readonly string[]
  placeholder: string
  /** Shown when what was typed matches no option. */
  emptyText?: string
  required?: boolean
  disabled?: boolean
  error?: string
  hint?: string
}) {
  // What the member is typing, or `null` while they are not: the input then
  // shows the picked option and the list shows every option.
  const [query, setQuery] = React.useState<string | null>(null)
  const [open, setOpen] = React.useState(false)
  const [active, setActive] = React.useState(0)

  const listId = `${id}-listbox`
  const optionId = (index: number) => `${id}-option-${index}`
  const search = normalize(query ?? "")
  const matches = search
    ? options.filter((option) => normalize(option).includes(search))
    : options
  const showList = open && matches.length > 0

  // Keep the highlighted option in view when arrow keys walk a long list.
  React.useEffect(() => {
    if (!showList) return
    document.getElementById(`${id}-option-${active}`)?.scrollIntoView({
      block: "nearest",
    })
  }, [showList, active, id])

  function openList() {
    if (open) return
    setOpen(true)
    setActive(Math.max(0, options.indexOf(value)))
  }

  function close() {
    setOpen(false)
    setQuery(null)
  }

  function choose(option: string) {
    onChange(option)
    close()
  }

  function handleBlur() {
    // Typed a name in full without picking it: take it.
    const typed = normalize(query ?? "")
    const exact = typed
      ? options.find((option) => normalize(option) === typed)
      : undefined
    if (exact) onChange(exact)
    close()
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault()
        if (!open) openList()
        else setActive((index) => Math.min(index + 1, matches.length - 1))
        break
      case "ArrowUp":
        event.preventDefault()
        if (!open) openList()
        else setActive((index) => Math.max(index - 1, 0))
        break
      case "Enter":
        // Picks while the list is open, so it must not submit the form too.
        if (showList) {
          event.preventDefault()
          const option = matches[active]
          if (option) choose(option)
        }
        break
      case "Escape":
        if (open) {
          event.preventDefault()
          close()
        }
        break
    }
  }

  return (
    <div className="relative">
      <input
        id={id}
        name={id}
        type="text"
        role="combobox"
        aria-expanded={showList}
        aria-controls={showList ? listId : undefined}
        aria-autocomplete="list"
        aria-activedescendant={showList ? optionId(active) : undefined}
        aria-invalid={!!error}
        aria-describedby={describedBy(id, { error, hint })}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        required={required}
        disabled={disabled}
        placeholder={placeholder}
        value={query ?? value}
        onChange={(event) => {
          setQuery(event.target.value)
          setOpen(true)
          setActive(0)
        }}
        onClick={openList}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        className={fieldClassName(
          !!error,
          "pr-9 disabled:cursor-not-allowed disabled:opacity-60"
        )}
      />
      <CaretDownIcon
        weight="bold"
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute top-1/2 right-3.5 size-3.5 -translate-y-1/2 text-muted-foreground transition-transform",
          open && "rotate-180"
        )}
      />

      {open ? (
        <div
          // Keeps the input focused while the list is clicked or scrolled.
          onMouseDown={(event) => event.preventDefault()}
          className="absolute inset-x-0 top-full z-20 mt-1 overflow-hidden rounded-md border border-input bg-popover text-popover-foreground shadow-lg"
        >
          {matches.length > 0 ? (
            <ul
              id={listId}
              role="listbox"
              aria-label={placeholder}
              className="max-h-60 overflow-y-auto py-1"
            >
              {matches.map((option, index) => (
                <li
                  key={option}
                  id={optionId(index)}
                  role="option"
                  aria-selected={option === value}
                  onClick={() => choose(option)}
                  onMouseEnter={() => setActive(index)}
                  className={cn(
                    "flex cursor-pointer items-center justify-between gap-2 px-3.5 py-2 text-sm",
                    index === active && "bg-accent text-accent-foreground",
                    option === value && "font-semibold"
                  )}
                >
                  {option}
                  {option === value ? (
                    <CheckIcon
                      weight="bold"
                      aria-hidden="true"
                      className="size-3.5 shrink-0"
                    />
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-3.5 py-3 text-sm text-muted-foreground">
              {emptyText}
            </p>
          )}
        </div>
      ) : null}

      <p className="sr-only" aria-live="polite">
        {open
          ? matches.length > 0
            ? `${matches.length} pilihan tersedia`
            : emptyText
          : ""}
      </p>
    </div>
  )
}
