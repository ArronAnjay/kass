"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/context/AuthContext"
import DashboardLayout from "@/components/layout/dashboard-layout"
import ReportsContent from "@/components/reports/reports-content"

export default function ReportsPage() {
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
      <ReportsContent />
    </DashboardLayout>
  )
}
