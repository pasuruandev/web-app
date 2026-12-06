"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeftIcon,
  CircleNotchIcon,
  FloppyDiskIcon,
} from "@phosphor-icons/react"
import { site } from "@/app/_data/content"
import { ButtonPrimaryButton } from "@/components/primitives"
import { ProfileFields } from "@/components/profile-fields"
import { SocialFields } from "@/components/social-fields"
import { ProfileAvatarField } from "./profile-avatar-field"
import {
  cleanValues,
  toPayload,
  validateProfileStep,
  validateSocialStep,
  toMemberProfile,
  type MemberProfile,
  type Occupation,
  type ProfileErrors,
  type ProfileField,
  type ProfileValues,
  type Region,
} from "@/lib/profile"
import { notify } from "@/lib/notify"
import { updateProfile } from "../actions"

const INVALID_ON_SERVER =
  "Ada isian yang perlu diperbaiki. Periksa kolom yang ditandai."
const CALL_FAILED =
  "Tidak dapat terhubung ke server. Periksa koneksi, lalu coba lagi."

/**
 * Edit form for the member's own profile, on the Update Profil page. The
 * same fields and rules as the onboarding, in one page.
 *
 * `initialValues` seeds the inputs, `occupations` and `regions` are the
 * dropdown options. `onSaved` gets the name and profile as the API stored them, not
 * as typed. `backHref` is where the back button and "Batal" go, without
 * saving.
 */
export function ProfileForm({
  initialValues,
  occupations,
  regions,
  onSaved,
  backHref,
}: {
  initialValues: ProfileValues
  occupations: readonly Occupation[]
  regions: readonly Region[]
  onSaved: (saved: { name: string; profile: MemberProfile }) => void
  backHref: string
}) {
  const router = useRouter()
  const [values, setValues] = React.useState<ProfileValues>(initialValues)
  const [errors, setErrors] = React.useState<ProfileErrors>({})
  const [saving, startSaving] = React.useTransition()

  // The page exists only for this form, and the link that opened it is gone
  // after the navigation, so start in the first field.
  React.useEffect(() => {
    document.getElementById("name")?.focus()
  }, [])

  function handleChange<K extends ProfileField>(
    field: K,
    value: ProfileValues[K]
  ) {
    setValues((current) => ({ ...current, [field]: value }))
    // Clear a field's error as soon as the member starts fixing it.
    setErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return

    const found = {
      ...validateProfileStep(values),
      ...validateSocialStep(values),
    }
    setErrors(found)

    const firstInvalid = Object.keys(found)[0]
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus()
      return
    }

    const cleaned = cleanValues(values)
    startSaving(async () => {
      let result: Awaited<ReturnType<typeof updateProfile>>
      try {
        result = await updateProfile(toPayload(cleaned))
      } catch (error) {
        // The call itself failed (network down, server restarting): there
        // is no result to read, but the member still gets told.
        console.error("[profil] update failed:", error)
        notify.failed(CALL_FAILED)
        return
      }

      switch (result.status) {
        case "success": {
          // What the API stored, not what was typed: `toMemberProfile` only
          // returns null for a missing profile, which a PUT answer never is.
          const profile = toMemberProfile(result.profile)
          if (!profile) {
            notify.failed(
              "Profil tersimpan, tetapi tidak bisa ditampilkan. Muat ulang halaman."
            )
            return
          }
          notify.updated("Profil")
          onSaved({ name: cleaned.name, profile })
          return
        }
        case "unauthenticated":
          notify.sessionExpired()
          router.replace(site.signInUrl)
          return
        case "invalid": {
          setErrors(result.fieldErrors)
          notify.failed(INVALID_ON_SERVER)
          const first = Object.keys(result.fieldErrors)[0]
          if (first) document.getElementById(first)?.focus()
          return
        }
        case "error":
          notify.failed(result.message)
          return
      }
    })
  }

  // Leaving mid-save is blocked, like the submit button.
  const leaveLinkProps = saving
    ? {
        "aria-disabled": true,
        tabIndex: -1,
        onClick: (event: React.MouseEvent) => event.preventDefault(),
      }
    : {}

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-labelledby="ubah-profil-title"
      aria-busy={saving}
      className="glass-strong flex flex-col gap-8 rounded-lg p-5 sm:p-6"
    >
      <div className="flex items-center gap-3">
        <Link
          href={backHref}
          aria-label="Kembali ke Profil"
          {...leaveLinkProps}
          className="chip inline-flex size-10 shrink-0 items-center justify-center rounded-full text-foreground transition-colors outline-none hover:bg-[var(--glass-bg-strong)] focus-visible:ring-2 focus-visible:ring-ring aria-disabled:pointer-events-none aria-disabled:opacity-60"
        >
          <ArrowLeftIcon weight="bold" aria-hidden="true" className="size-5" />
        </Link>
        <h2 id="ubah-profil-title" className="text-xl font-extrabold">
          Update Profil
        </h2>
      </div>

      {/* Disabled while saving, so nothing changes under the request. */}
      <fieldset disabled={saving} className="flex flex-col gap-8">
        <ProfileAvatarField disabled={saving} />
        <ProfileFields
          values={values}
          errors={errors}
          onChange={handleChange}
          occupations={occupations}
          regions={regions}
        />

        <div className="border-t border-[var(--glass-hairline)] pt-6">
          <h3 className="text-sm font-semibold">Akun Sosial Media</h3>
          <p className="mt-1 mb-4 text-xs text-muted-foreground">
            Cukup username akun, tanpa tautan lengkap.
          </p>
          <SocialFields
            values={values}
            errors={errors}
            onChange={handleChange}
          />
        </div>
      </fieldset>

      <div className="flex flex-col-reverse gap-3 border-t border-[var(--glass-hairline)] pt-6 sm:flex-row sm:justify-end">
        <Link
          href={backHref}
          {...leaveLinkProps}
          className="glass inline-flex h-11 items-center justify-center rounded-full px-6 text-sm font-semibold text-foreground transition-all duration-200 outline-none hover:bg-[var(--glass-bg-strong)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-px aria-disabled:pointer-events-none aria-disabled:opacity-60"
        >
          Batal
        </Link>
        <ButtonPrimaryButton
          type="submit"
          disabled={saving}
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
            <FloppyDiskIcon
              weight="bold"
              aria-hidden="true"
              className="size-4"
            />
          )}
          {saving ? "Menyimpan…" : "Simpan Profil"}
        </ButtonPrimaryButton>
      </div>
    </form>
  )
}
