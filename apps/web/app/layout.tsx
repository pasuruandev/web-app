import type { Metadata } from "next"
import { DM_Sans, Geist_Mono } from "next/font/google"

import "@workspace/ui/globals.css"
import "./landing.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@workspace/ui/components/sonner"
import { cn } from "@workspace/ui/lib/utils"
import { site } from "./_data/content"

// Variable font used for headings and body text.
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-sans" })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export const metadata: Metadata = {
  // Lets relative URLs in page metadata (canonical, Open Graph) resolve.
  metadataBase: new URL(site.url),
  applicationName: "PasuruanDev",
  openGraph: { siteName: "PasuruanDev", locale: "id_ID" },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        "font-sans",
        dmSans.variable
      )}
    >
      <body>
        <ThemeProvider>
          {children}
          {/* The one toast host for the whole app: see `lib/notify.ts`. */}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
