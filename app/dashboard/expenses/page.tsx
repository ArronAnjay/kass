"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/context/AuthContext"
import DashboardLayout from "@/components/layout/dashboard-layout"
import ExpensesContent from "@/components/expenses/expenses-content"

export default function ExpensesPage() {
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
      <ExpensesContent />
    </DashboardLayout>
  )
}
