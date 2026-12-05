"use client"

import Link from "next/link"
import { EyeIcon, PencilSimpleIcon } from "@phosphor-icons/react"

import { site } from "@/app/_data/content"
import { ButtonPrimaryLink } from "@/components/primitives"
import { useMember } from "@/app/member/_components/member-session-provider"
import { ProfileDetails } from "./profile-details"
import { ProfileHeader } from "./profile-header"
import { useProfileState } from "./profile-state"

/**
 * Profil page: the profile as a read-only view. "Update Profil" opens the
 * edit form on its own page, `/member/profil/update`, and "Lihat Public
 * Profile" opens what everyone else sees, `/profile/:username`.
 */
export function MemberProfile() {
  const member = useMember()
  const { values, occupationName } = useProfileState()

  return (
    <div className="flex flex-col gap-8">
      <ProfileHeader
        action={
          <div className="flex flex-wrap items-center gap-3">
            {/* Only with a username: that is what the public URL is made of. */}
            {values?.username ? (
              <Link
                href={`/profile/${values.username}`}
                className="glass inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold text-foreground transition-all duration-200 outline-none hover:bg-[var(--glass-bg-strong)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-px"
              >
                <EyeIcon weight="bold" aria-hidden="true" className="size-4" />
                Lihat Public Profile
              </Link>
            ) : null}
            <ButtonPrimaryLink
              href={`${site.memberUrl}/profil/update`}
              className="shrink-0 px-6"
            >
              <PencilSimpleIcon
                weight="bold"
                aria-hidden="true"
                className="size-4"
              />
              Update Profil
            </ButtonPrimaryLink>
          </div>
        }
      />

      {values ? (
        <ProfileDetails
          member={member}
          values={values}
          occupation={occupationName}
        />
      ) : (
        <p
          role="status"
          className="glass-strong rounded-lg p-6 text-sm leading-relaxed text-muted-foreground sm:p-8"
        >
          Profilmu belum bisa ditampilkan. Muat ulang halaman ini beberapa saat
          lagi.
        </p>
      )}
    </div>
  )
}
