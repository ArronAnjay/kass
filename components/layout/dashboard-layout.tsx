"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/context/AuthContext"
import Navbar from "@/components/layout/navbar"
import Sidebar from "@/components/layout/sidebar"
import type React from "react"

function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const { user, logout } = useAuth()
  const router = useRouter()

  const handleLogout = async () => {
    try {
      await logout()
      router.push("/")
    } catch (error) {
      console.error("Logout failed:", error)
    }
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
      <div
        className={`flex-1 flex flex-col overflow-hidden ${sidebarOpen ? "ml-48 md:ml-0" : "ml-16 md:ml-0"} md:ml-0 transition-all duration-300`}
      >
        <Navbar
          onSidebarToggle={() => setSidebarOpen(!sidebarOpen)}
          userEmail={user?.email || ""}
          onLogout={handleLogout}
        />
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  )
}

export { DashboardLayout }
export default DashboardLayout
