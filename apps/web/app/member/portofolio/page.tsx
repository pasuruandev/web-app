"use client"

import { PlusIcon } from "@phosphor-icons/react"
import { ButtonPrimaryLink } from "@/components/primitives"
import { PortfolioHeader } from "./portfolio-header"
import { PublicProfileLink } from "../_components/public-profile-link"
import { useMember } from "../_components/member-session-provider"
import { PortfolioSection } from "@/components/portfolio-section"

export default function MemberPortfolios() {
  const { profile } = useMember()
  return (
    <>
      <PortfolioHeader
        action={
          profile?.username && (
            <div className="flex flex-wrap items-center gap-3">
              <PublicProfileLink />
              <ButtonPrimaryLink
                href="/member/portofolio/form"
                className="shrink-0 px-6"
              >
                <PlusIcon weight="bold" aria-hidden="true" className="size-4" />
                Tambah portofolio
              </ButtonPrimaryLink>
            </div>
          )
        }
      />
      {profile?.username ? (
        <PortfolioSection username={profile.username} manage />
      ) : (
        <p role="status">Profil belum tersedia.</p>
      )}
    </>
  )
}
