"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { site } from "@/app/_data/content"
import { withKnownRegion, type Occupation, type Region } from "@/lib/profile"
import { getOccupations, getRegions } from "../actions"
import { ProfileForm } from "./profile-form"
import { ProfileHeader } from "./profile-header"
import { useProfileState } from "./profile-state"

const profileUrl = `${site.memberUrl}/profil`

type Options =
  | { status: "loading" }
  | { status: "ready"; occupations: Occupation[]; regions: Region[] }
  | { status: "failed" }

/** Update Profil page: the edit form, which returns to Profil after a save. */
export function MemberProfileUpdate() {
  const router = useRouter()
  const { values, applySaved } = useProfileState()
  const [options, setOptions] = React.useState<Options>({ status: "loading" })

  // The dropdown options come from the API on every visit, so a pekerjaan an
  // admin added or hid since the last visit is reflected.
  React.useEffect(() => {
    let active = true
    Promise.all([getOccupations(), getRegions()]).then(
      ([occupations, regions]) => {
        if (!active) return
        setOptions(
          occupations && occupations.length > 0 && regions && regions.length > 0
            ? { status: "ready", occupations, regions }
            : { status: "failed" }
        )
      }
    )
    return () => {
      active = false
    }
  }, [])

  // A save can finish after the member has already left this page (e.g. via
  // the sidebar). Don't pull them back to Profil in that case.
  const mounted = React.useRef(false)
  React.useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  return (
    <div className="flex flex-col gap-8">
      <ProfileHeader />
      {!values || options.status === "failed" ? (
        <p
          role="status"
          className="glass-strong rounded-lg p-6 text-sm leading-relaxed text-muted-foreground sm:p-8"
        >
          Formulir belum bisa dimuat. Muat ulang halaman ini beberapa saat lagi.
        </p>
      ) : options.status === "loading" ? (
        <p
          role="status"
          className="glass-strong rounded-lg p-6 text-sm text-muted-foreground sm:p-8"
        >
          Memuat formulir…
        </p>
      ) : (
        <ProfileForm
          // A stored domisili that is not on the list is emptied, to be picked again.
          initialValues={withKnownRegion(values, options.regions)}
          occupations={options.occupations}
          regions={options.regions}
          backHref={profileUrl}
          onSaved={(saved) => {
            applySaved(saved)
            if (mounted.current) router.push(profileUrl)
          }}
        />
      )}
    </div>
  )
}
