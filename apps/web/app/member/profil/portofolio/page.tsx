import { redirect } from "next/navigation"

export default async function PortfolioFormRedirect({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>
}) {
  const { edit } = await searchParams
  redirect(
    "/member/portofolio/form" +
      (edit ? "?edit=" + encodeURIComponent(edit) : "")
  )
}
