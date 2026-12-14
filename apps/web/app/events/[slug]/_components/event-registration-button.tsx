"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowRightIcon,
  CalendarCheckIcon,
  CheckCircleIcon,
  CircleNotchIcon,
  HouseIcon,
  HourglassIcon,
  SignInIcon,
  TicketIcon,
  UserCirclePlusIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@workspace/ui/components/alert-dialog"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { cn } from "@workspace/ui/lib/utils"

import { site } from "@/app/_data/content"
import { ButtonGlass, ButtonPrimaryButton } from "@/components/primitives"
import type { EventRegistration } from "@/lib/event-registrations"
import {
  cleanValues,
  JOB_LEVEL_OPTIONS,
  toPayload,
  validateProfileStep,
  withKnownRegion,
  type Occupation,
  type ProfileErrors,
  type ProfileValues,
  type Region,
} from "@/lib/profile"
import { registerEventAction } from "../actions"

export type EventRegistrationAuthState = {
  isSignedIn: boolean
  isOnboard: boolean
  registration: EventRegistration | null
  profileValues: ProfileValues | null
  occupations: Occupation[]
  regions: Region[]
}

type ModalState =
  | { type: "none" }
  | { type: "login" }
  | { type: "onboarding" }
  | { type: "form" }
  | { type: "success"; registration: EventRegistration }
  | { type: "error"; message: string }

const fieldInputClass =
  "h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"

export function EventRegistrationButton({
  eventSlug,
  eventTitle,
  registrationLabel,
  authState,
  hideRegisteredState = false,
  className,
}: {
  eventSlug: string
  eventTitle: string
  registrationLabel?: string
  authState: EventRegistrationAuthState
  hideRegisteredState?: boolean
  className?: string
}) {
  const [registration, setRegistration] =
    React.useState<EventRegistration | null>(authState.registration)
  const [pending, setPending] = React.useState(false)
  const [modal, setModal] = React.useState<ModalState>({ type: "none" })

  const [formValues, setFormValues] = React.useState<ProfileValues | null>(
    () =>
      authState.profileValues
        ? withKnownRegion(authState.profileValues, authState.regions)
        : null
  )
  const [notes, setNotes] = React.useState("")
  const [notesError, setNotesError] = React.useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = React.useState<ProfileErrors>({})
  const [formError, setFormError] = React.useState<string | null>(null)

  const selectedRegion = React.useMemo(
    () =>
      authState.regions.find(
        (region) => region.province === (formValues?.province ?? "")
      ),
    [authState.regions, formValues?.province]
  )

  function handleOpenRegistration() {
    if (!authState.isSignedIn) {
      setModal({ type: "login" })
      return
    }
    if (!authState.isOnboard || !formValues) {
      setModal({ type: "onboarding" })
      return
    }
    setFieldErrors({})
    setNotesError(null)
    setFormError(null)
    setModal({ type: "form" })
  }

  function updateField<K extends keyof ProfileValues>(
    field: K,
    value: ProfileValues[K]
  ) {
    setFormValues((prev) => (prev ? { ...prev, [field]: value } : prev))
    setFieldErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
  }

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!formValues) return

    const cleaned = cleanValues(formValues)
    const errors = validateProfileStep(cleaned)
    const trimmedNotes = notes.trim()
    if (!trimmedNotes) {
      setNotesError("Alasan mengikuti event ini wajib diisi.")
    }
    if (Object.keys(errors).length > 0 || !trimmedNotes) {
      setFieldErrors(errors)
      setFormError("Periksa kembali kolom yang masih belum valid.")
      return
    }

    setPending(true)
    setFormError(null)
    try {
      const result = await registerEventAction(eventSlug, {
        profile: toPayload(cleaned),
        notes: trimmedNotes,
      })

      if (result.status === "unauthenticated") {
        setModal({ type: "login" })
        return
      }
      if (result.status === "not_onboarded") {
        setModal({ type: "onboarding" })
        return
      }
      if (result.status === "profile_error") {
        setFieldErrors(result.fieldErrors)
        setFormError(result.message)
        return
      }
      if (result.status === "error") {
        setModal({ type: "error", message: result.message })
        return
      }

      setRegistration(result.registration)
      setModal({ type: "success", registration: result.registration })
    } finally {
      setPending(false)
    }
  }

  const isPendingVerification = registration?.status === "pending_verification"
  const label = registrationLabel || "Daftar Event"

  return (
    <>
      {registration ? (
        hideRegisteredState ? null : (
          <div className={cn("flex flex-col gap-2", className)}>
            <div className="inline-flex items-center justify-center gap-2 rounded-lg border border-[color-mix(in_oklch,var(--brand-green),transparent_70%)] bg-[color-mix(in_oklch,var(--brand-green),transparent_88%)] px-4 py-2.5 text-sm font-semibold text-[var(--brand-green-ink)]">
              {isPendingVerification ? (
                <HourglassIcon weight="bold" className="size-4 shrink-0" />
              ) : (
                <CheckCircleIcon weight="bold" className="size-4 shrink-0" />
              )}
              <span>
                {isPendingVerification
                  ? "Menunggu Verifikasi Admin"
                  : "Sudah Terdaftar"}
              </span>
            </div>
            <ButtonGlass href="/member/tiket" size="lg" className="w-full">
              <TicketIcon weight="bold" className="size-4" />
              Lihat Tiket Saya
            </ButtonGlass>
          </div>
        )
      ) : (
        <ButtonPrimaryButton
          type="button"
          size="lg"
          disabled={pending}
          onClick={handleOpenRegistration}
          className={className}
        >
          {label}
          <ArrowRightIcon weight="bold" className="size-4" />
        </ButtonPrimaryButton>
      )}

      {/* Registration confirmation & profile review form */}
      <Dialog
        open={modal.type === "form"}
        onOpenChange={(open) => {
          if (pending) return
          if (!open) setModal({ type: "none" })
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto p-6 sm:max-w-2xl">
          <DialogHeader className="relative -mx-6 -mt-6 mb-1 overflow-hidden border-b border-[color-mix(in_oklch,#16a34a,transparent_82%)] bg-[color-mix(in_oklch,#16a34a,transparent_92%)] px-6 py-5 pr-12 text-left">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 h-full w-36 bg-[radial-gradient(#16a34a_1.25px,transparent_1.25px)] [mask-image:radial-gradient(ellipse_at_top_right,black_25%,transparent_75%)] [background-size:10px_10px] opacity-35"
            />
            <div className="relative flex items-start gap-3.5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-[color-mix(in_oklch,#16a34a,transparent_72%)] bg-[color-mix(in_oklch,#16a34a,transparent_86%)] text-[#15803d] shadow-xs dark:text-[#4ade80]">
                <CalendarCheckIcon weight="bold" className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold tracking-wider text-[#15803d] uppercase dark:text-[#4ade80]">
                  Pendaftaran Event
                </p>
                <DialogTitle className="mt-0.5 text-lg font-bold tracking-tight">
                  Konfirmasi Data &amp; Daftar Event
                </DialogTitle>
                <DialogDescription className="mt-1 leading-relaxed">
                  Periksa data profilmu sebelum mendaftar ke{" "}
                  <span className="font-semibold text-foreground">
                    {eventTitle}
                  </span>
                  . Jika ada data yang berubah, kamu bisa langsung
                  memperbaruinya di sini.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          {formValues ? (
            <form onSubmit={handleFormSubmit} className="flex flex-col gap-4">
              {formError ? (
                <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
                  {formError}
                </div>
              ) : null}

              <div className="flex flex-col gap-1.5">
                <label htmlFor="reg-name" className="text-xs font-semibold">
                  Nama Lengkap
                </label>
                <input
                  id="reg-name"
                  type="text"
                  value={formValues.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  className={fieldInputClass}
                />
                {fieldErrors.name ? (
                  <p className="text-xs text-destructive">{fieldErrors.name}</p>
                ) : null}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="reg-occupation"
                    className="text-xs font-semibold"
                  >
                    Pekerjaan
                  </label>
                  <select
                    id="reg-occupation"
                    value={formValues.occupationId}
                    onChange={(e) =>
                      updateField("occupationId", e.target.value)
                    }
                    className={fieldInputClass}
                  >
                    <option value="">Pilih pekerjaan</option>
                    {authState.occupations.map((occ) => (
                      <option key={occ.id} value={String(occ.id)}>
                        {occ.name}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.occupationId ? (
                    <p className="text-xs text-destructive">
                      {fieldErrors.occupationId}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="reg-job-level"
                    className="text-xs font-semibold"
                  >
                    Level Pekerjaan
                  </label>
                  <select
                    id="reg-job-level"
                    value={formValues.jobLevel}
                    onChange={(e) => updateField("jobLevel", e.target.value)}
                    className={fieldInputClass}
                  >
                    <option value="">Pilih level</option>
                    {JOB_LEVEL_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.jobLevel ? (
                    <p className="text-xs text-destructive">
                      {fieldErrors.jobLevel}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="reg-institution"
                  className="text-xs font-semibold"
                >
                  Institusi / Perusahaan{" "}
                  <span className="font-normal text-muted-foreground">
                    (opsional)
                  </span>
                </label>
                <input
                  id="reg-institution"
                  type="text"
                  value={formValues.institution}
                  onChange={(e) => updateField("institution", e.target.value)}
                  placeholder="Nama kampus / perusahaan"
                  className={fieldInputClass}
                />
                {fieldErrors.institution ? (
                  <p className="text-xs text-destructive">
                    {fieldErrors.institution}
                  </p>
                ) : null}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="reg-province"
                    className="text-xs font-semibold"
                  >
                    Provinsi
                  </label>
                  <select
                    id="reg-province"
                    value={formValues.province}
                    onChange={(e) => {
                      const nextProvince = e.target.value
                      setFormValues((prev) =>
                        prev
                          ? { ...prev, province: nextProvince, regency: "" }
                          : prev
                      )
                      setFieldErrors((prev) => {
                        const next = { ...prev }
                        delete next.province
                        delete next.regency
                        return next
                      })
                    }}
                    className={fieldInputClass}
                  >
                    <option value="">Pilih provinsi</option>
                    {authState.regions.map((region) => (
                      <option key={region.province} value={region.province}>
                        {region.province}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.province ? (
                    <p className="text-xs text-destructive">
                      {fieldErrors.province}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="reg-regency"
                    className="text-xs font-semibold"
                  >
                    Kota / Kabupaten
                  </label>
                  <select
                    id="reg-regency"
                    value={formValues.regency}
                    disabled={!selectedRegion}
                    onChange={(e) => updateField("regency", e.target.value)}
                    className={fieldInputClass}
                  >
                    <option value="">Pilih kota/kabupaten</option>
                    {(selectedRegion?.regencies ?? []).map((regency) => (
                      <option key={regency} value={regency}>
                        {regency}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.regency ? (
                    <p className="text-xs text-destructive">
                      {fieldErrors.regency}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="reg-notes" className="text-xs font-semibold">
                  Alasan mengikuti event ini{" "}
                  <span className="text-destructive">*</span>
                </label>
                <textarea
                  id="reg-notes"
                  rows={2}
                  required
                  maxLength={500}
                  value={notes}
                  onChange={(e) => {
                    setNotes(e.target.value)
                    if (notesError) setNotesError(null)
                  }}
                  placeholder="Ceritakan alasan atau harapanmu mengikuti event ini..."
                  className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
                />
                {notesError ? (
                  <p className="text-xs text-destructive">{notesError}</p>
                ) : null}
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  disabled={pending}
                  onClick={() => setModal({ type: "none" })}
                >
                  Batal
                </Button>
                <Button type="submit" variant="primary" disabled={pending}>
                  {pending ? (
                    <>
                      <CircleNotchIcon
                        weight="bold"
                        className="animate-spin motion-reduce:animate-none"
                      />
                      Mengirim Pendaftaran…
                    </>
                  ) : (
                    <>
                      Simpan &amp; Daftar Event
                      <ArrowRightIcon weight="bold" />
                    </>
                  )}
                </Button>
              </DialogFooter>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Login required */}
      <AlertDialog
        open={modal.type === "login"}
        onOpenChange={(open) => {
          if (!open) setModal({ type: "none" })
        }}
      >
        <AlertDialogContent className="p-6 sm:max-w-lg">
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-[color-mix(in_oklch,var(--brand-orange),transparent_84%)] text-[var(--brand-orange-ink)]">
              <SignInIcon weight="bold" />
            </AlertDialogMedia>
            <AlertDialogTitle>Login atau Daftar Member Dulu</AlertDialogTitle>
            <AlertDialogDescription>
              Untuk mendaftar ke{" "}
              <span className="font-semibold text-foreground">
                {eventTitle}
              </span>
              , kamu harus masuk dan terdaftar sebagai member PasuruanDev
              terlebih dahulu.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="-mx-6 -mb-6 p-4 px-6">
            <AlertDialogCancel>Tutup</AlertDialogCancel>
            <Button variant="primary" asChild>
              <Link href={site.signInUrl}>
                Login / Daftar
                <ArrowRightIcon weight="bold" />
              </Link>
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Onboarding required */}
      <AlertDialog
        open={modal.type === "onboarding"}
        onOpenChange={(open) => {
          if (!open) setModal({ type: "none" })
        }}
      >
        <AlertDialogContent className="p-6 sm:max-w-lg">
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-[color-mix(in_oklch,var(--brand-orange),transparent_84%)] text-[var(--brand-orange-ink)]">
              <UserCirclePlusIcon weight="bold" />
            </AlertDialogMedia>
            <AlertDialogTitle>Lengkapi Profil Member Dulu</AlertDialogTitle>
            <AlertDialogDescription>
              Akunmu sudah masuk, tetapi profil member belum lengkap. Selesaikan
              onboarding member terlebih dahulu untuk mendaftar event ini.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="-mx-6 -mb-6 p-4 px-6">
            <AlertDialogCancel>Tutup</AlertDialogCancel>
            <Button variant="primary" asChild>
              <Link href="/onboarding">
                Lengkapi Profil
                <ArrowRightIcon weight="bold" />
              </Link>
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Registration success */}
      <AlertDialog
        open={modal.type === "success"}
        onOpenChange={(open) => {
          if (!open) setModal({ type: "none" })
        }}
      >
        <AlertDialogContent className="overflow-hidden p-6 sm:max-w-lg">
          {modal.type === "success" ? (
            <>
              <AlertDialogHeader className="relative -mx-6 -mt-6 overflow-hidden border-b border-[color-mix(in_oklch,#16a34a,transparent_82%)] bg-[color-mix(in_oklch,#16a34a,transparent_92%)] px-6 py-6 text-center sm:place-items-center sm:text-center">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 right-0 h-full w-36 bg-[radial-gradient(#16a34a_1.25px,transparent_1.25px)] [mask-image:radial-gradient(ellipse_at_top_right,black_25%,transparent_75%)] [background-size:10px_10px] opacity-35"
                />
                <div className="relative flex w-full flex-col items-center justify-center text-center">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-[color-mix(in_oklch,#16a34a,transparent_72%)] bg-[color-mix(in_oklch,#16a34a,transparent_86%)] text-[#15803d] shadow-xs dark:text-[#4ade80]">
                    {modal.registration.status === "pending_verification" ? (
                      <HourglassIcon weight="bold" className="size-6" />
                    ) : (
                      <CheckCircleIcon weight="bold" className="size-6" />
                    )}
                  </span>
                  <p className="mt-3 text-[11px] font-bold tracking-wider text-[#15803d] uppercase dark:text-[#4ade80]">
                    {modal.registration.status === "pending_verification"
                      ? "Menunggu Verifikasi"
                      : "Tiket Terbit"}
                  </p>
                  <AlertDialogTitle className="mt-1 text-lg font-bold tracking-tight">
                    {modal.registration.status === "pending_verification"
                      ? "Pendaftaran Menunggu Verifikasi"
                      : "Pendaftaran Berhasil!"}
                  </AlertDialogTitle>
                  <AlertDialogDescription className="mt-1 max-w-md leading-relaxed">
                    {modal.registration.status === "pending_verification" ? (
                      <>
                        Pendaftaranmu untuk{" "}
                        <span className="font-semibold text-foreground">
                          {eventTitle}
                        </span>{" "}
                        telah diterima dan sedang menunggu verifikasi admin.
                      </>
                    ) : (
                      <>
                        Kamu resmi terdaftar di{" "}
                        <span className="font-semibold text-foreground">
                          {eventTitle}
                        </span>
                        . Simpan kode tiket di bawah untuk check-in.
                      </>
                    )}
                  </AlertDialogDescription>
                </div>
              </AlertDialogHeader>
              <div className="rounded-xl border border-dashed border-[color-mix(in_oklch,#16a34a,transparent_68%)] bg-[color-mix(in_oklch,#16a34a,transparent_95%)] px-4 py-3.5 text-center">
                <p className="text-[11px] font-semibold tracking-wider text-[#15803d] uppercase dark:text-[#4ade80]">
                  Kode Tiket
                </p>
                <p className="mt-1 font-mono text-lg font-bold tracking-wider text-foreground">
                  {modal.registration.ticketCode}
                </p>
              </div>
              <AlertDialogFooter className="-mx-6 -mb-6 p-4 px-6 sm:justify-center">
                <Button variant="outline" asChild>
                  <Link href="/">
                    <HouseIcon weight="bold" />
                    Ke Beranda
                  </Link>
                </Button>
                <Button variant="primary" asChild>
                  <Link href="/member/tiket">
                    <TicketIcon weight="bold" />
                    Lihat Tiket
                  </Link>
                </Button>
              </AlertDialogFooter>
            </>
          ) : null}
        </AlertDialogContent>
      </AlertDialog>

      {/* Registration error */}
      <AlertDialog
        open={modal.type === "error"}
        onOpenChange={(open) => {
          if (!open) setModal({ type: "none" })
        }}
      >
        <AlertDialogContent className="p-6 sm:max-w-lg">
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-destructive/15 text-destructive">
              <WarningCircleIcon weight="bold" />
            </AlertDialogMedia>
            <AlertDialogTitle>Pendaftaran Gagal</AlertDialogTitle>
            <AlertDialogDescription>
              {modal.type === "error" ? modal.message : null}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="-mx-6 -mb-6 p-4 px-6">
            <AlertDialogAction
              variant="primary"
              onClick={() => setModal({ type: "none" })}
            >
              Mengerti
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
