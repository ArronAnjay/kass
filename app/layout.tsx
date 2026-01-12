import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { AuthProvider } from "@/context/AuthContext"
import "./globals.css"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "KAS PPLG",
  description: "Sistem Manajemen KAS Kelas X PPLG",
  generator: "v0.app",
  icons: {
    icon: [
      {
        url: "/LOGOKELAS.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/LOGOKELAS.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/LOGOKELAS.png",
        type: "image/svg+xml",
      },
    ],
    apple: "/LOGOKELAS.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="id">
      <body className={`font-sans antialiased`}>
        <AuthProvider>{children}</AuthProvider>
        <Analytics />
      </body>
    </html>
  )
}
