import type { Metadata } from "next"
import { Eyebrow } from "@/components/primitives"
import { verifySession } from "@/lib/dal"
import {
  emptyProfileValues,
  profileToValues,
  withKnownRegion,
} from "@/lib/profile"
import { OnboardingWizard } from "./_components/onboarding-wizard"
import { fetchOccupations, fetchRegions } from "@/lib/profile-api"

export const metadata: Metadata = {
  title: "Lengkapi Profil · PasuruanDev",
}

/**
 * For any signed-in member, also one who already onboarded: the form then
 * starts from the stored profile instead of an empty one, and saving again
 * replaces it. A visitor without a session is sent to sign-in before the
 * form renders. This is the one page of the onboarding that reads the
 * session on the server, so it is not static.
 */
export default async function OnboardingPage() {
  const member = await verifySession()

  const [occupations, regions] = await Promise.all([
    fetchOccupations(),
    fetchRegions(),
  ])

  // A member without a stored profile starts empty, with the name from their
  // Google account.
  const initialValues = member.profile
    ? profileToValues(member.name, member.profile)
    : { ...emptyProfileValues, name: member.name }

  return (
    <section
      aria-labelledby="onboarding-title"
      className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6 sm:py-10"
    >
      <div className="mb-8 flex flex-col items-center gap-4 text-center">
        <Eyebrow>Onboarding</Eyebrow>
        <h1
          id="onboarding-title"
          className="text-3xl leading-[1.1] font-extrabold sm:text-4xl"
        >
          Selamat datang di <span className="gradient-text">PasuruanDev</span>
        </h1>

        <p className="pb-0 text-center">
          Agar mempermudah kita berkoneksi di Komunitas PasuruanDev <br />
          {member.isOnboard
            ? "Data profilmu sudah terisi. Ubah seperlunya, lalu simpan lagi."
            : "Silahkan lengkapi data dibawah ini!"}
        </p>
      </div>
      {occupations &&
      occupations.length > 0 &&
      regions &&
      regions.length > 0 ? (
        <OnboardingWizard
          occupations={occupations}
          regions={regions}
          // A stored domisili that is not on the list is emptied, to be picked again.
          initialValues={withKnownRegion(initialValues, regions)}
          initialImage={member.image}
        />
      ) : (
        // The form cannot work without its dropdown options.
        <div
          role="alert"
          className="glass-strong rounded-lg p-6 text-center text-sm leading-relaxed text-muted-foreground sm:p-8"
        >
          Formulir belum bisa dimuat. Muat ulang halaman ini beberapa saat lagi.
        </div>
      )}
    </section>
  )
}
