"use client"

import type React from "react"

interface DesktopDashboardLayoutProps {
  title: string
  subtitle: string
  statCards: React.ReactNode
  mainContent: React.ReactNode
}

export function DesktopDashboardLayout({ title, subtitle, statCards, mainContent }: DesktopDashboardLayoutProps) {
  return (
    <div className="space-y-6 md:space-y-8 lg:space-y-10">
      <div>
        <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-3">{title}</h1>
        <p className="text-base md:text-lg text-muted-foreground">{subtitle}</p>
      </div>

      <div className="grid lg:grid-cols-4 gap-6 lg:gap-8">{statCards}</div>

      <div className="grid lg:grid-cols-2 gap-8 lg:gap-10">{mainContent}</div>
    </div>
  )
}
