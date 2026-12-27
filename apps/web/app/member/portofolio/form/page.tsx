import { PortfolioHeader } from "../portfolio-header"
import { PortfolioEditor } from "../portfolio-editor"

export default async function PortfolioFormPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>
}) {
  const { edit } = await searchParams
  return (
    <>
      <PortfolioHeader />
      <PortfolioEditor edit={edit} />
    </>
  )
}
