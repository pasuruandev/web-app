"use client"

import * as React from "react"
import { XIcon } from "@phosphor-icons/react"
import { cn } from "@workspace/ui/lib/utils"

import { describedBy, fieldClassName } from "@/components/form-field"
import { MAX_SKILL_LENGTH, MAX_SKILLS } from "@/lib/profile"

/**
 * Tag input for skills: pressing Enter or typing a comma (",") turns the
 * current text into a chip. Pasting comma-separated values splits them into
 * individual tags as well, and Backspace on an empty input removes the last
 * tag.
 */
export function SkillsInput({
  id,
  value,
  onChange,
  tagLabel = "skill",
  placeholder = "Ketik skill lalu Enter atau koma, misal: Laravel, MySQL",
  error,
  hint,
}: {
  id: string
  value: readonly string[]
  onChange: (next: string[]) => void
  placeholder?: string
  tagLabel?: string
  error?: string
  hint?: string
}) {
  const [draft, setDraft] = React.useState("")
  const inputRef = React.useRef<HTMLInputElement>(null)

  const addSkills = React.useCallback(
    (raw: string) => {
      const parts = raw
        .split(",")
        .map((part) => part.trim())
        .filter(Boolean)
      if (parts.length === 0) return

      const seen = new Set(value.map((item) => item.toLowerCase()))
      const next = [...value]
      for (const part of parts) {
        if (next.length >= MAX_SKILLS) break
        const clipped = part.slice(0, MAX_SKILL_LENGTH)
        const key = clipped.toLowerCase()
        if (seen.has(key)) continue
        seen.add(key)
        next.push(clipped)
      }
      if (next.length !== value.length) {
        onChange(next)
      }
    },
    [onChange, value]
  )

  function removeSkill(index: number) {
    onChange(value.filter((_, i) => i !== index))
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault()
      if (draft.trim()) {
        addSkills(draft)
        setDraft("")
      }
      return
    }
    if (event.key === "Backspace" && draft === "" && value.length > 0) {
      event.preventDefault()
      removeSkill(value.length - 1)
    }
  }

  function handleInputChange(event: React.ChangeEvent<HTMLInputElement>) {
    const raw = event.target.value
    if (!raw.includes(",")) {
      setDraft(raw)
      return
    }
    const segments = raw.split(",")
    const trailing = segments.pop() ?? ""
    addSkills(segments.join(","))
    setDraft(trailing.trimStart())
  }

  function handleBlur() {
    if (!draft.trim()) return
    addSkills(draft)
    setDraft("")
  }

  const atLimit = value.length >= MAX_SKILLS

  return (
    <div
      onClick={() => inputRef.current?.focus()}
      className={cn(
        fieldClassName(
          !!error,
          "flex min-h-[42px] cursor-text flex-wrap items-center gap-1.5 px-2.5 py-1.5 focus-within:ring-2 focus-within:ring-ring/50"
        ),
        error ? "focus-within:border-destructive" : "focus-within:border-ring"
      )}
    >
      {value.map((skill, index) => (
        <span
          key={skill.toLowerCase()}
          className="inline-flex max-w-full items-center gap-1 rounded-full bg-[color-mix(in_oklch,var(--brand-green),transparent_84%)] py-0.5 pr-1.5 pl-2.5 text-xs font-semibold text-[var(--brand-green-ink)]"
        >
          <span className="truncate">{skill}</span>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              removeSkill(index)
            }}
            aria-label={`Hapus ${tagLabel} ${skill}`}
            className="inline-flex size-4 shrink-0 items-center justify-center rounded-full transition-colors outline-none hover:bg-black/10 focus-visible:ring-2 focus-visible:ring-ring dark:hover:bg-white/15"
          >
            <XIcon weight="bold" aria-hidden="true" className="size-3" />
          </button>
        </span>
      ))}
      <input
        ref={inputRef}
        id={id}
        type="text"
        value={draft}
        maxLength={MAX_SKILL_LENGTH}
        disabled={atLimit}
        placeholder={
          value.length === 0
            ? placeholder
            : atLimit
              ? `Maksimal ${MAX_SKILLS} ${tagLabel}`
              : `Tambah ${tagLabel}`
        }
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        aria-invalid={!!error}
        aria-describedby={describedBy(id, { error, hint })}
        className="min-w-[140px] flex-1 bg-transparent px-1 py-1 text-sm text-foreground outline-none placeholder:text-muted-foreground/60 disabled:cursor-not-allowed"
      />
    </div>
  )
}
