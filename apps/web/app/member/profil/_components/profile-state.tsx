"use client"

import * as React from "react"
import {
  useMember,
  useUpdateMember,
} from "@/app/member/_components/member-session-provider"
import { profileToValues, type ProfileValues } from "@/lib/profile"
import type { MemberProfile } from "@/lib/profile"

type ProfileState = {
  /**
   * Profile as shown on Profil and in the Update form, or `null` when the
   * member has no stored profile.
   */
  values: ProfileValues | null
  /** Name of the chosen occupation: `values` only has its ID. */
  occupationName: string
  /**
   * Put what the API stored (`name`, `profile`) into the member session.
   * Telling the member it worked is the caller's job (`notify.updated`).
   */
  applySaved: (saved: { name: string; profile: MemberProfile }) => void
}

const ProfileStateContext = React.createContext<ProfileState | null>(null)

/**
 * Profile values shared by the Profil page and its Update page. Lives in
 * `../layout.tsx`, which stays mounted while navigating between the two.
 *
 * The values are not kept here: they come from the member session
 * (`useMember`), the one copy the sidebar and every page read. A save
 * writes what the API stored back into that session, so Profil, the
 * sidebar and a later visit to Profil (after leaving this section, even)
 * all show it, without reloading.
 */
export function ProfileStateProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const member = useMember()
  const updateMember = useUpdateMember()

  const values = React.useMemo(
    () =>
      member.profile ? profileToValues(member.name, member.profile) : null,
    [member.name, member.profile]
  )

  const applySaved = React.useCallback(
    (next: { name: string; profile: MemberProfile }) => {
      updateMember({ name: next.name, profile: next.profile })
    },
    [updateMember]
  )

  const state = React.useMemo(
    () => ({
      values,
      occupationName: member.profile?.occupation ?? "",
      applySaved,
    }),
    [values, member.profile?.occupation, applySaved]
  )

  return (
    <ProfileStateContext.Provider value={state}>
      {children}
    </ProfileStateContext.Provider>
  )
}

export function useProfileState(): ProfileState {
  const context = React.useContext(ProfileStateContext)
  if (!context) {
    throw new Error(
      "useProfileState() must be used within <ProfileStateProvider>"
    )
  }
  return context
}
