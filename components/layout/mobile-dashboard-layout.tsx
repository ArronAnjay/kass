"use client"

import type React from "react"

interface MobileDashboardLayoutProps {
  title: string
  subtitle: string
  statCards: React.ReactNode
  mainContent: React.ReactNode
}

export function MobileDashboardLayout({ title, subtitle, statCards, mainContent }: MobileDashboardLayoutProps) {
  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="px-4 sm:px-5">
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">{title}</h1>
        <p className="text-xs sm:text-sm text-muted-foreground">{subtitle}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 px-4 sm:px-5">{statCards}</div>

      <div className="grid grid-cols-1 gap-4 sm:gap-5 px-4 sm:px-5">{mainContent}</div>
    </div>
  )
}
