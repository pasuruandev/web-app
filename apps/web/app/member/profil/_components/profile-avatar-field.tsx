"use client"

import {
  useMember,
  useUpdateMember,
} from "@/app/member/_components/member-session-provider"
import { AvatarUploadField } from "@/components/avatar-upload-field"
import { uploadProfileAvatar } from "../actions"

/**
 * Profile photo section on Update Profil, wired to the member session context.
 */
export function ProfileAvatarField({ disabled }: { disabled?: boolean }) {
  const member = useMember()
  const updateMember = useUpdateMember()

  return (
    <AvatarUploadField
      name={member.name}
      image={member.image}
      disabled={disabled}
      uploadAction={uploadProfileAvatar}
      onUploaded={(image) => updateMember({ image })}
    />
  )
}
