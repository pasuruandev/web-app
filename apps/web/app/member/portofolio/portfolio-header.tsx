import { ProfileHeader } from "../profil/_components/profile-header"

export function PortfolioHeader({ action }: { action?: React.ReactNode }) {
  return (
    <ProfileHeader
      action={action}
      section="Portofolio"
      description="Kelola karya yang tampil di profil publik kamu."
    />
  )
}
