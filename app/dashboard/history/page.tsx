"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/context/AuthContext"
import DashboardLayout from "@/components/layout/dashboard-layout"
import HistoryContent from "@/components/history/history-content"

export default function HistoryPage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.push("/")
    }
  }, [user, loading, router])

  if (!user) return null

  return (
    <DashboardLayout>
      <HistoryContent />
    </DashboardLayout>
  )
}
