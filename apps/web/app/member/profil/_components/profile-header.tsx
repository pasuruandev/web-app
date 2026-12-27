import { Eyebrow } from "@/components/primitives"

/** Page header shared by Profil and Update Profil. `action` sits on the right from `sm` up. */
export function ProfileHeader({
  action,
  section = "Profil",
  description = "Lengkapi profil supaya sesama anggota lebih mengenal kamu.",
}: {
  action?: React.ReactNode
  section?: string
  description?: string
}) {
  return (
    <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-3">
        <Eyebrow>{section}</Eyebrow>
        <h1 className="text-3xl leading-[1.1] font-extrabold sm:text-4xl">
          {section} Kamu
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          {description}
        </p>
      </div>
      {action}
    </header>
  )
}
