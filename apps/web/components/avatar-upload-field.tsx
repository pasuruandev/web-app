"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { CameraIcon } from "@phosphor-icons/react"
import { site } from "@/app/_data/content"
import { AvatarCropDialog } from "@/components/avatar-crop-dialog"
import { MemberAvatar } from "@/components/member-avatar"
import { notify } from "@/lib/notify"
import type { UploadAvatarResult } from "@/lib/profile-api"

const MAX_FILE_BYTES = 5 * 1024 * 1024
const ACCEPTED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"])

/**
 * Profile photo section: shows the member's current avatar, opens a file
 * picker, launches the crop dialog, and uploads the cropped image via
 * `uploadAction`.
 */
export function AvatarUploadField({
  name,
  image,
  disabled,
  uploadAction,
  onUploaded,
}: {
  name: string
  image: string | null
  disabled?: boolean
  uploadAction: (formData: FormData) => Promise<UploadAvatarResult>
  onUploaded: (image: string) => void
}) {
  const router = useRouter()
  const inputRef = React.useRef<HTMLInputElement>(null)

  const [cropSrc, setCropSrc] = React.useState<string | null>(null)
  const [uploading, setUploading] = React.useState(false)

  // Revoke any object URL created for the cropper when replaced or unmounted.
  React.useEffect(() => {
    return () => {
      if (cropSrc) URL.revokeObjectURL(cropSrc)
    }
  }, [cropSrc])

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    // Reset input so picking the same file again still triggers onChange.
    event.target.value = ""
    if (!file) return

    if (!ACCEPTED_TYPES.has(file.type)) {
      notify.failed("Format foto harus JPG, PNG, atau WebP.")
      return
    }
    if (file.size > MAX_FILE_BYTES) {
      notify.failed("Ukuran foto maksimal 5 MB.")
      return
    }

    setCropSrc(URL.createObjectURL(file))
  }

  async function handleConfirmCrop(blob: Blob) {
    if (uploading) return
    setUploading(true)
    try {
      const ext = blob.type === "image/webp" ? "webp" : "jpg"
      const formData = new FormData()
      formData.append(
        "file",
        new File([blob], `avatar.${ext}`, { type: blob.type || "image/webp" })
      )

      const result = await uploadAction(formData)
      switch (result.status) {
        case "success":
          onUploaded(result.image)
          notify.updated("Foto profil")
          setCropSrc(null)
          return
        case "unauthenticated":
          notify.sessionExpired()
          setCropSrc(null)
          router.replace(site.signInUrl)
          return
        case "error":
          notify.failed(result.message)
          return
      }
    } catch (error) {
      console.error("[profil] avatar upload failed:", error)
      notify.failed(
        "Tidak dapat terhubung ke server. Periksa koneksi, lalu coba lagi."
      )
    } finally {
      setUploading(false)
    }
  }

  return (
    <>
      <div className="flex flex-col gap-4 border-b border-[var(--glass-hairline)] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <MemberAvatar
            name={name}
            image={image}
            className="size-20 text-2xl"
          />
          <div>
            <h3 className="text-sm font-semibold">Foto Profil</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Format JPG, PNG, atau WebP. Maksimal 5 MB.
            </p>
          </div>
        </div>

        <div>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            disabled={disabled || uploading}
            className="sr-only"
            aria-label="Pilih foto profil"
          />
          <button
            type="button"
            disabled={disabled || uploading}
            onClick={() => inputRef.current?.click()}
            className="glass inline-flex h-10 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold text-foreground transition-all duration-200 outline-none hover:bg-[var(--glass-bg-strong)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-px disabled:pointer-events-none disabled:opacity-60"
          >
            <CameraIcon weight="bold" aria-hidden="true" className="size-4" />
            Ganti Foto
          </button>
        </div>
      </div>

      <AvatarCropDialog
        imageSrc={cropSrc}
        uploading={uploading}
        onCancel={() => setCropSrc(null)}
        onConfirm={handleConfirmCrop}
      />
    </>
  )
}
