export const metadata = { title: "Portofolio · Member PasuruanDev" }

export default function PortfolioLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <div className="flex flex-col gap-8">{children}</div>
}
