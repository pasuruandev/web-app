import { ProfileStateProvider } from "./_components/profile-state"

/**
 * Shared by `/member/profil` and `/member/profil/update`. A layout stays
 * mounted across navigations between its pages, so the profile values saved
 * on the Update page are still there on Profil.
 */
export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <ProfileStateProvider>{children}</ProfileStateProvider>
}
