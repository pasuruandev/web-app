"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  CircleNotchIcon,
} from "@phosphor-icons/react"
import { site } from "@/app/_data/content"
import { notify } from "@/lib/notify"
import {
  checkUsername,
  completeOnboarding,
  uploadOnboardingAvatar,
} from "../actions"
import {
  cleanValues,
  normalizeUsername,
  profileFields,
  USERNAME_TAKEN_MESSAGE,
  toPayload,
  validateProfileStep,
  validateSocialStep,
  type Occupation,
  type ProfileErrors,
  type ProfileField,
  type ProfileValues,
  type Region,
} from "@/lib/profile"
import { glassActionClass } from "./action-styles"
import { OnboardingDone } from "./onboarding-done"
import { AvatarUploadField } from "@/components/avatar-upload-field"
import { ButtonPrimaryButton } from "@/components/primitives"
import { ProfileFields } from "@/components/profile-fields"
import { SocialFields } from "@/components/social-fields"
import { onboardingSteps, Stepper } from "./stepper"

type StepNumber = 1 | 2

const stepCopy: Record<StepNumber, { title: string; description: string }> = {
  1: {
    title: "Data profil",
    description:
      "Supaya sesama anggota komunitas bisa mengenalmu. Kolom bertanda * wajib diisi.",
  },
  2: {
    title: "Sosial media",
    description:
      "Cukup username akun, tanpa tautan lengkap. Semua kolom boleh dikosongkan dan bisa diisi nanti lewat halaman profil.",
  },
}

const INVALID_ON_SERVER =
  "Ada isian yang perlu diperbaiki. Periksa kolom yang ditandai."
const CALL_FAILED =
  "Tidak dapat terhubung ke server. Periksa koneksi, lalu coba lagi."

function isProfileField(field: string) {
  return (profileFields as readonly string[]).includes(field)
}

/**
 * The two onboarding steps in one card. The first step only moves forward
 * once its fields are valid and its username is free (see
 * `advanceFromProfileStep`). The second step saves everything through the
 * `completeOnboarding` Server Action (which calls the API) and shows the
 * finish screen only when that succeeded.
 *
 * `occupations` and `regions` are the dropdown options from the API. `initialValues` seed
 * the inputs: the member's stored profile when they onboarded before, else
 * an empty profile with the name from their Google account. Saving again
 * replaces the stored profile.
 */
export function OnboardingWizard({
  occupations,
  regions,
  initialValues,
  initialImage,
}: {
  occupations: readonly Occupation[]
  regions: readonly Region[]
  initialValues: ProfileValues
  initialImage: string | null
}) {
  const router = useRouter()
  const [step, setStep] = React.useState<StepNumber>(1)
  const [values, setValues] = React.useState<ProfileValues>(initialValues)
  const [avatarImage, setAvatarImage] = React.useState<string | null>(
    initialImage
  )
  const [errors, setErrors] = React.useState<ProfileErrors>({})
  const [saving, startSaving] = React.useTransition()
  const [done, setDone] = React.useState(false)

  // After the step changes, the button that was pressed is gone. Put focus on
  // the new step's heading so keyboard and screen reader users start there.
  // Only when a step change asked for it, so the first render keeps focus put.
  const headingRef = React.useRef<HTMLHeadingElement>(null)
  const focusHeadingNext = React.useRef(false)
  React.useEffect(() => {
    if (!focusHeadingNext.current) return
    focusHeadingNext.current = false
    headingRef.current?.focus()
  }, [step])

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

  function goTo(next: StepNumber, nextErrors: ProfileErrors = {}) {
    focusHeadingNext.current = true
    setErrors(nextErrors)
    setStep(next)
  }

  // A field to focus once the form is editable again. Focusing right after
  // an async check would hit a disabled field: the fieldset stays disabled
  // until the transition ends.
  const focusFieldNext = React.useRef<string | null>(null)
  React.useEffect(() => {
    if (saving || !focusFieldNext.current) return
    document.getElementById(focusFieldNext.current)?.focus()
    focusFieldNext.current = null
  }, [saving, errors])

  // Last username the API said is free, so going back and forth between the
  // steps does not ask again.
  const confirmedUsername = React.useRef<string | null>(null)

  /**
   * Step 1 to step 2, once step 1 is valid. Asks the API whether the username
   * is taken, so the member hears it now instead of after step 2. Keeping
   * the username they already have is fine, and so is a check that cannot
   * be answered: `save` asks again and has the final say.
   */
  function advanceFromProfileStep() {
    const username = normalizeUsername(values.username)
    if (
      username === normalizeUsername(initialValues.username) ||
      username === confirmedUsername.current
    ) {
      goTo(2)
      return
    }

    startSaving(async () => {
      let result: Awaited<ReturnType<typeof checkUsername>>
      try {
        result = await checkUsername(username)
      } catch (error) {
        console.error("[onboarding] username check failed:", error)
        result = "unknown"
      }

      switch (result) {
        case "taken":
          setErrors({ username: USERNAME_TAKEN_MESSAGE })
          focusFieldNext.current = "username"
          return
        case "unauthenticated":
          notify.sessionExpired()
          router.replace(site.signInUrl)
          return
        case "available":
          confirmedUsername.current = username
          goTo(2)
          return
        case "unknown":
          goTo(2)
          return
      }
    })
  }

  function save() {
    const cleaned = cleanValues(values)
    startSaving(async () => {
      let result: Awaited<ReturnType<typeof completeOnboarding>>
      try {
        result = await completeOnboarding(toPayload(cleaned))
      } catch (error) {
        // The call itself failed (network down, server restarting): there
        // is no result to read, but the member still gets told.
        console.error("[onboarding] save failed:", error)
        notify.failed(CALL_FAILED)
        return
      }

      switch (result.status) {
        case "success":
          setValues(cleaned)
          setDone(true)
          return
        case "unauthenticated":
          // The session ended while the form was open.
          notify.sessionExpired()
          router.replace(site.signInUrl)
          return
        case "invalid": {
          // Only reachable if the API disagrees with the checks above, for
          // example a pick that became unavailable. Show it on its field.
          notify.failed(INVALID_ON_SERVER)
          const first = Object.keys(result.fieldErrors)[0]
          if (first && isProfileField(first)) {
            goTo(1, result.fieldErrors)
          } else {
            setErrors(result.fieldErrors)
            if (first) document.getElementById(first)?.focus()
          }
          return
        }
        case "error":
          notify.failed(result.message)
          return
      }
    })
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return

    const found =
      step === 1 ? validateProfileStep(values) : validateSocialStep(values)
    setErrors(found)

    const firstInvalid = Object.keys(found)[0]
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus()
      return
    }

    if (step === 1) {
      advanceFromProfileStep()
      return
    }

    save()
  }

  return (
    <div className="glass-strong rounded-lg p-5 sm:p-8">
      {done ? (
        <OnboardingDone name={values.name} />
      ) : (
        <>
          <Stepper current={step} />
          {/* `key` remounts the form per step: fresh enter animation, and the
              submit button is a new element instead of "Lanjut" turning into
              "Selesai" in the middle of the click that triggered it. */}
          <form
            key={step}
            noValidate
            onSubmit={handleSubmit}
            aria-labelledby="onboarding-step-title"
            aria-busy={saving}
            className="mt-8 flex flex-col gap-6 motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2"
          >
            <div className="flex flex-col gap-2">
              <p className="text-xs font-semibold tracking-wide text-[var(--brand-green-ink)] uppercase">
                Langkah {step} dari {onboardingSteps.length}
              </p>
              <h2
                id="onboarding-step-title"
                ref={headingRef}
                tabIndex={-1}
                className="text-2xl font-extrabold outline-none"
              >
                {stepCopy[step].title}
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {stepCopy[step].description}
              </p>
            </div>

            {/* Disabled while saving, so nothing changes under the request. */}
            <fieldset disabled={saving} className="contents">
              {step === 1 ? (
                <div className="flex flex-col gap-6">
                  <AvatarUploadField
                    name={values.name || "Member"}
                    image={avatarImage}
                    disabled={saving}
                    uploadAction={uploadOnboardingAvatar}
                    onUploaded={setAvatarImage}
                  />
                  <ProfileFields
                    values={values}
                    errors={errors}
                    onChange={handleChange}
                    occupations={occupations}
                    regions={regions}
                  />
                </div>
              ) : (
                <SocialFields
                  values={values}
                  errors={errors}
                  onChange={handleChange}
                />
              )}
            </fieldset>

            <div className="flex flex-col-reverse gap-3 border-t border-[var(--glass-hairline)] pt-6 sm:flex-row sm:justify-end">
              {step === 2 ? (
                <button
                  type="button"
                  onClick={() => goTo(1)}
                  disabled={saving}
                  className={glassActionClass}
                >
                  <ArrowLeftIcon
                    weight="bold"
                    aria-hidden="true"
                    className="size-4"
                  />
                  Kembali
                </button>
              ) : null}
              <ButtonPrimaryButton
                type="submit"
                disabled={saving}
                className="px-6"
              >
                {saving ? (
                  <>
                    <CircleNotchIcon
                      weight="bold"
                      aria-hidden="true"
                      className="size-4 animate-spin motion-reduce:animate-none"
                    />
                    {step === 1 ? "Memeriksa…" : "Menyimpan…"}
                  </>
                ) : step === 1 ? (
                  <>
                    Lanjut
                    <ArrowRightIcon
                      weight="bold"
                      aria-hidden="true"
                      className="size-4"
                    />
                  </>
                ) : (
                  <>
                    <CheckIcon
                      weight="bold"
                      aria-hidden="true"
                      className="size-4"
                    />
                    Selesai
                  </>
                )}
              </ButtonPrimaryButton>
            </div>
          </form>
        </>
      )}
    </div>
  )
}
