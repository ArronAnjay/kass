"use client"

import { useState, useEffect } from "react"
import StatCard from "@/components/dashboard/stat-card"
import { formatCurrency } from "@/lib/currency-formatter"
import { db } from "@/lib/firebase"
import { collection, getDocs } from "firebase/firestore"
import { useIsMobile } from "@/hooks/use-mobile"
import { MobileDashboardLayout } from "@/components/layout/mobile-dashboard-layout"
import { DesktopDashboardLayout } from "@/components/layout/desktop-dashboard-layout"

export default function DashboardContent() {
  const isMobile = useIsMobile()
  const [stats, setStats] = useState({
    totalCashIn: 0,
    totalExpense: 0,
    currentBalance: 0,
    totalStudents: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const studentsSnap = await getDocs(collection(db, "students"))
        const cashSnap = await getDocs(collection(db, "cash"))
        const expenseSnap = await getDocs(collection(db, "expenses"))

        let totalCashIn = 0
        let totalExpense = 0

        cashSnap.forEach((doc) => {
          const data = doc.data()
          totalCashIn += data.amount || 0
        })

        expenseSnap.forEach((doc) => {
          const data = doc.data()
          totalExpense += data.amount || 0
        })

        setStats({
          totalCashIn,
          totalExpense,
          currentBalance: totalCashIn - totalExpense,
          totalStudents: studentsSnap.size,
        })
      } catch (error) {
        console.error("Error fetching stats:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  if (loading) {
    return <div className="text-center py-12 text-muted-foreground">Loading dashboard...</div>
  }

  const statCardsComponent = (
    <>
      <StatCard title="Total Kas Masuk" value={formatCurrency(stats.totalCashIn)} icon="💰" trend="up" />
      <StatCard title="Total Pengeluaran" value={formatCurrency(stats.totalExpense)} icon="📤" trend="down" />
      <StatCard
        title="Saldo Terkini"
        value={formatCurrency(stats.currentBalance)}
        icon="💳"
        trend={stats.currentBalance > 0 ? "up" : "down"}
      />
      <StatCard title="Total Siswa" value={stats.totalStudents.toString()} icon="👥" trend="neutral" />
    </>
  )

  const mainContentComponent = (
    <>
      <div className="glassmorphism p-5 sm:p-6 md:p-8 rounded-xl sm:rounded-2xl border border-white/10">
        <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground mb-5 sm:mb-6">Statistik Bulanan</h2>
        <div className="flex items-center justify-center h-40 sm:h-48 md:h-56 text-muted-foreground text-sm sm:text-base rounded-lg bg-white/5">
          <p>Grafik akan ditampilkan di sini (Chart.js)</p>
        </div>
      </div>

      <div className="glassmorphism p-5 sm:p-6 md:p-8 rounded-xl sm:rounded-2xl border border-white/10">
        <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground mb-5 sm:mb-6">Notifikasi</h2>
        <div className="space-y-3 sm:space-y-4 md:space-y-5">
          <div className="bg-amber-900/40 border-2 border-amber-700/60 rounded-xl p-4 sm:p-5 hover:bg-amber-900/50 transition-colors">
            <p className="text-sm sm:text-base text-amber-100 font-medium">Ada 5 siswa dengan pembayaran tidak lunas</p>
          </div>
          <div className="bg-blue-900/40 border-2 border-blue-700/60 rounded-xl p-4 sm:p-5 hover:bg-blue-900/50 transition-colors">
            <p className="text-sm sm:text-base text-blue-100 font-medium">Laporan bulanan siap untuk diunduh</p>
          </div>
        </div>
      </div>
    </>
  )

  const DashboardLayout = isMobile ? MobileDashboardLayout : DesktopDashboardLayout

  return (
    <DashboardLayout
      title="Dashboard"
      subtitle=""
      statCards={statCardsComponent}
      mainContent={mainContentComponent}
    />
  )
}
