import Link from "next/link"
import { CircleNotchIcon, FloppyDiskIcon } from "@phosphor-icons/react"
import { ButtonPrimaryButton } from "@/components/primitives"

export function ProfileFormActions({
  backHref,
  saveLabel,
  saving = false,
  disabled = false,
}: {
  backHref: string
  saveLabel: string
  saving?: boolean
  disabled?: boolean
}) {
  return (
    <div className="flex flex-col-reverse gap-3 border-t border-[var(--glass-hairline)] pt-6 sm:col-span-full sm:flex-row sm:justify-end">
      <Link
        href={backHref}
        aria-disabled={saving || undefined}
        tabIndex={saving ? -1 : undefined}
        onClick={(event) => {
          if (saving) event.preventDefault()
        }}
        className="glass inline-flex h-11 items-center justify-center rounded-full px-6 text-sm font-semibold text-foreground transition-all duration-200 outline-none hover:bg-[var(--glass-bg-strong)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-px aria-disabled:pointer-events-none aria-disabled:opacity-60"
      >
        Batal
      </Link>
      <ButtonPrimaryButton
        type="submit"
        disabled={saving || disabled}
        aria-busy={saving}
        className="px-6"
      >
        {saving ? (
          <CircleNotchIcon
            weight="bold"
            aria-hidden="true"
            className="size-4 animate-spin motion-reduce:animate-none"
          />
        ) : (
          <FloppyDiskIcon weight="bold" aria-hidden="true" className="size-4" />
        )}
        {saving ? "Menyimpan…" : saveLabel}
      </ButtonPrimaryButton>
    </div>
  )
}
