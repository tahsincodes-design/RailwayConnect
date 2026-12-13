import {
  Inter,
  JetBrains_Mono,
  Manrope,
  Playfair_Display,
} from "next/font/google"

import "./globals.css"
import { SiteHeader } from "@/components/layout/navbar/site-header"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/sonner"
import { AuthSessionProvider } from "@/lib/auth-session-provider"
import { getNavbarSession } from "@/lib/navbar-session"
import { cn } from "@/lib/utils"

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
})

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
})

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
})

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const session = await getNavbarSession()

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        playfair.variable,
        manrope.variable,
        inter.variable,
        jetbrainsMono.variable
      )}
    >
      <body>
        <ThemeProvider>
          <AuthSessionProvider initialSession={session}>
            <SiteHeader />
            <main id="main-content">{children}</main>
          </AuthSessionProvider>
          <Toaster position="top-right" richColors closeButton />
        </ThemeProvider>
      </body>
    </html>
  )
}
