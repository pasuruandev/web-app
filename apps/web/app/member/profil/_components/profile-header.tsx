import { Eyebrow } from "@/components/primitives"

/** Page header shared by Profil and Update Profil. `action` sits on the right from `sm` up. */
export function ProfileHeader({ action }: { action?: React.ReactNode }) {
  return (
    <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-3">
        <Eyebrow>Profil</Eyebrow>
        <h1 className="text-3xl leading-[1.1] font-extrabold sm:text-4xl">
          Profil Kamu
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Lengkapi profil supaya sesama anggota lebih mengenal kamu.
        </p>
      </div>
      {action}
    </header>
  )
}
