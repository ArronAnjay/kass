"use client"

import { useState, useEffect } from "react"
import { db } from "@/lib/firebase"
import { collection, getDocs } from "firebase/firestore"
import ReportCharts from "@/components/reports/report-charts"
import ReportExport from "@/components/reports/report-export"
import { CustomSelect } from "@/components/ui/custom-select"

interface ReportData {
  totalCashIn: number
  totalExpenses: number
  balance: number
  studentCount: number
  monthlyData: Array<{
    month: string
    cashIn: number
    expenses: number
  }>
}

export default function ReportsContent() {
  const [reportData, setReportData] = useState<ReportData | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())
  const years = Array.from({ length: 3 }, (_, i) => new Date().getFullYear() + i)

  useEffect(() => {
    fetchReportData()
  }, [selectedYear])

  const fetchReportData = async () => {
    try {
      setLoading(true)

      // Fetch cash data
      const cashSnapshot = await getDocs(collection(db, "cash"))
      const cashData = cashSnapshot.docs.map((doc) => ({
        ...doc.data(),
        recordedDate: doc.data().recordedDate?.toDate() || new Date(),
      }))

      // Fetch expenses data
      const expensesSnapshot = await getDocs(collection(db, "expenses"))
      const expensesData = expensesSnapshot.docs.map((doc) => ({
        ...doc.data(),
        date: doc.data().date?.toDate() || new Date(),
      }))

      // Fetch students data
      const studentsSnapshot = await getDocs(collection(db, "students"))
      const studentCount = studentsSnapshot.size

      // Filter by year and calculate totals
      const yearCashData = cashData.filter((c) => c.recordedDate.getFullYear() === selectedYear)
      const yearExpensesData = expensesData.filter(
        (e) => e.date.getFullYear() === selectedYear && e.approvalStatus === "approved",
      )

      const totalCashIn = yearCashData.reduce((sum, c) => sum + (c.amount || 0), 0)
      const totalExpenses = yearExpensesData.reduce((sum, e) => sum + (e.amount || 0), 0)
      const balance = totalCashIn - totalExpenses

      // Calculate monthly data
      const monthlyData: Record<string, { cashIn: number; expenses: number }> = {}
      const months = [
        "Januari",
        "Februari",
        "Maret",
        "April",
        "Mei",
        "Juni",
        "Juli",
        "Agustus",
        "September",
        "Oktober",
        "November",
        "Desember",
      ]

      months.forEach((month) => {
        monthlyData[month] = { cashIn: 0, expenses: 0 }
      })

      yearCashData.forEach((cash) => {
        const monthIndex = cash.recordedDate.getMonth()
        monthlyData[months[monthIndex]].cashIn += cash.amount || 0
      })

      yearExpensesData.forEach((expense) => {
        const monthIndex = expense.date.getMonth()
        monthlyData[months[monthIndex]].expenses += expense.amount || 0
      })

      setReportData({
        totalCashIn,
        totalExpenses,
        balance,
        studentCount,
        monthlyData: months.map((month) => ({
          month,
          ...monthlyData[month],
        })),
      })
    } catch (error) {
      console.error("Error fetching report data:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading || !reportData) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-foreground">Laporan</h1>
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary mx-auto"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Laporan</h1>
          <p className="text-white/70">Ringkasan keuangan kelas per tahun</p>
        </div>
        <ReportExport data={reportData} year={selectedYear} />
      </div>

      <div className="w-48">
        <CustomSelect
          label="Pilih Tahun"
          value={String(selectedYear)}
          onChange={(year) => setSelectedYear(Number(year))}
          options={years.map((year) => ({ value: String(year), label: String(year) }))}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="base bg-card rounded-lg border border-border p-4">
          <p className="text-sm text-muted-foreground mb-2">Total Kas Masuk</p>
          <p className="text-2xl font-bold text-primary">Rp{reportData.totalCashIn.toLocaleString("id-ID")}</p>
        </div>
        <div className="base bg-card rounded-lg border border-border p-4">
          <p className="text-sm text-muted-foreground mb-2">Total Pengeluaran</p>
          <p className="text-2xl font-bold text-destructive">Rp{reportData.totalExpenses.toLocaleString("id-ID")}</p>
        </div>
        <div className="base bg-card rounded-lg border border-border p-4">
          <p className="text-sm text-muted-foreground mb-2">Saldo</p>
          <p className={`text-2xl font-bold ${reportData.balance >= 0 ? "text-accent" : "text-red-500"}`}>
            Rp{reportData.balance.toLocaleString("id-ID")}
          </p>
        </div>
        <div className="base bg-card rounded-lg border border-border p-4">
          <p className="text-sm text-muted-foreground mb-2">Total Siswa</p>
          <p className="text-2xl font-bold text-foreground">{reportData.studentCount}</p>
        </div>
      </div>

      <ReportCharts monthlyData={reportData.monthlyData} />
    </div>
  )
}
