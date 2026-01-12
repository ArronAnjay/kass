"use client"

import { useState, useEffect } from "react"
import { db } from "@/lib/firebase"
import { collection, getDocs } from "firebase/firestore"
import { useAuth } from "@/context/AuthContext"
import { CustomSelect } from "@/components/ui/custom-select"

interface ActivityRecord {
  id: string
  type: string
  description: string
  details: string
  timestamp: Date
  userEmail: string
  userId: string
  changedFields?: Record<string, { old: any; new: any }>
}

export default function HistoryContent() {
  const { userData } = useAuth()
  const [activities, setActivities] = useState<ActivityRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [filterType, setFilterType] = useState<"all" | ActivityRecord["type"]>("all")

  const typeOptions = [
    { value: "all", label: "Semua Tipe" },
    { value: "student_create", label: "Siswa Ditambah" },
    { value: "student_update", label: "Siswa Diperbarui" },
    { value: "student_delete", label: "Siswa Dihapus" },
    { value: "cash_create", label: "Kas Ditambah" },
    { value: "cash_update", label: "Kas Diperbarui" },
    { value: "cash_delete", label: "Kas Dihapus" },
    { value: "payment_create", label: "Pembayaran" },
    { value: "expense_create", label: "Pengeluaran Ditambah" },
    { value: "expense_update", label: "Pengeluaran Diperbarui" },
    { value: "expense_delete", label: "Pengeluaran Dihapus" },
    { value: "expense_approve", label: "Pengeluaran Disetujui" },
  ]

  useEffect(() => {
    fetchHistory()
  }, [])

  const fetchHistory = async () => {
    try {
      setLoading(true)

      const activitySnapshot = await getDocs(collection(db, "activityLog"))
      const activityRecords: ActivityRecord[] = []

      activitySnapshot.forEach((doc) => {
        const data = doc.data()
        activityRecords.push({
          id: doc.id,
          type: data.type || "unknown",
          description: data.description || "",
          details: data.details || "",
          timestamp: data.timestamp?.toDate() || new Date(),
          userEmail: data.userEmail || "Unknown",
          userId: data.userId || "",
          changedFields: data.changedFields || undefined,
        })
      })

      // Also fetch from old history collections for backward compatibility
      const cashSnapshot = await getDocs(collection(db, "cash"))
      const expensesSnapshot = await getDocs(collection(db, "expenses"))
      const paymentsSnapshot = await getDocs(collection(db, "payments"))
      const studentsSnapshot = await getDocs(collection(db, "students"))

      cashSnapshot.forEach((doc) => {
        const data = doc.data()
        activityRecords.push({
          id: `cash-${doc.id}`,
          type: "kas_masuk",
          description: `Kas masuk dari ${data.studentName}`,
          details: `Rp${data.amount?.toLocaleString("id-ID") || 0} untuk bulan ${data.month} ${data.year}`,
          timestamp: data.recordedDate?.toDate() || new Date(),
          userEmail: data.recordedBy || "System",
          userId: "",
        })
      })

      expensesSnapshot.forEach((doc) => {
        const data = doc.data()
        activityRecords.push({
          id: `expense-${doc.id}`,
          type: "pengeluaran",
          description: `Pengeluaran: ${data.description}`,
          details: `Rp${data.amount?.toLocaleString("id-ID") || 0} (${data.category})`,
          timestamp: data.date?.toDate() || new Date(),
          userEmail: data.createdBy || "System",
          userId: "",
        })
      })

      paymentsSnapshot.forEach((doc) => {
        const data = doc.data()
        activityRecords.push({
          id: `payment-${doc.id}`,
          type: "pembayaran",
          description: `Pembayaran dari ${data.studentName}`,
          details: `Rp${data.amount?.toLocaleString("id-ID") || 0} via ${data.method}`,
          timestamp: data.paymentDate?.toDate() || new Date(),
          userEmail: data.processedBy || "System",
          userId: "",
        })
      })

      // Sort by timestamp descending
      activityRecords.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())

      setActivities(activityRecords)
    } catch (error) {
      console.error("Error fetching history:", error)
    } finally {
      setLoading(false)
    }
  }

  const filteredHistory = filterType === "all" ? activities : activities.filter((h) => h.type === filterType)

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      student_create: "Siswa Ditambah",
      student_update: "Siswa Diperbarui",
      student_delete: "Siswa Dihapus",
      cash_create: "Kas Ditambah",
      cash_update: "Kas Diperbarui",
      cash_delete: "Kas Dihapus",
      payment_create: "Pembayaran",
      expense_create: "Pengeluaran Ditambah",
      expense_update: "Pengeluaran Diperbarui",
      expense_delete: "Pengeluaran Dihapus",
      expense_approve: "Pengeluaran Disetujui",
      kas_masuk: "Kas Masuk",
      pengeluaran: "Pengeluaran",
      siswa_added: "Siswa Ditambah",
      siswa_updated: "Siswa Diperbarui",
      pembayaran: "Pembayaran",
    }
    return labels[type] || type
  }

  const getTypeBadgeColor = (type: string) => {
    const colors: Record<string, { bg: string; text: string }> = {
      student_create: { bg: "bg-blue-500/30 border border-blue-400/50", text: "text-blue-200" },
      student_update: { bg: "bg-amber-500/30 border border-amber-400/50", text: "text-amber-200" },
      student_delete: { bg: "bg-red-500/30 border border-red-400/50", text: "text-red-200" },
      cash_create: { bg: "bg-green-500/30 border border-green-400/50", text: "text-green-200" },
      cash_update: { bg: "bg-green-500/30 border border-green-400/50", text: "text-green-200" },
      cash_delete: { bg: "bg-red-500/30 border border-red-400/50", text: "text-red-200" },
      payment_create: { bg: "bg-purple-500/30 border border-purple-400/50", text: "text-purple-200" },
      expense_create: { bg: "bg-red-500/30 border border-red-400/50", text: "text-red-200" },
      expense_update: { bg: "bg-amber-500/30 border border-amber-400/50", text: "text-amber-200" },
      expense_delete: { bg: "bg-red-500/30 border border-red-400/50", text: "text-red-200" },
      expense_approve: { bg: "bg-green-500/30 border border-green-400/50", text: "text-green-200" },
      kas_masuk: { bg: "bg-green-500/30 border border-green-400/50", text: "text-green-200" },
      pengeluaran: { bg: "bg-red-500/30 border border-red-400/50", text: "text-red-200" },
      siswa_added: { bg: "bg-blue-500/30 border border-blue-400/50", text: "text-blue-200" },
      siswa_updated: { bg: "bg-amber-500/30 border border-amber-400/50", text: "text-amber-200" },
      pembayaran: { bg: "bg-purple-500/30 border border-purple-400/50", text: "text-purple-200" },
    }
    return colors[type] || { bg: "bg-gray-500/30 border border-gray-400/50", text: "text-gray-200" }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Riwayat Aktivitas</h1>
        <p className="text-white/70">Log lengkap semua aktivitas, transaksi, dan perubahan data</p>
      </div>

      <div className="w-80">
        <CustomSelect
          label="Filter Tipe"
          value={filterType}
          onChange={(value) => setFilterType(value as typeof filterType)}
          options={typeOptions}
        />
      </div>

      <div className="backdrop-blur-md bg-white/10 rounded-xl border border-white/20 overflow-hidden">
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-400 mx-auto"></div>
          </div>
        ) : filteredHistory.length === 0 ? (
          <div className="text-center py-12 px-4">
            <p className="text-white/70">Belum ada riwayat aktivitas</p>
          </div>
        ) : (
          <div className="divide-y divide-white/10">
            {filteredHistory.map((record) => {
              const badge = getTypeBadgeColor(record.type)
              return (
                <div key={record.id} className="p-4 hover:bg-white/5 transition-colors duration-300">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <span className={`px-3 py-1 rounded-lg text-xs font-semibold ${badge.bg} ${badge.text}`}>
                          {getTypeLabel(record.type)}
                        </span>
                        <span className="text-xs text-white/70 font-medium">{record.userEmail}</span>
                        <span className="text-xs text-white/60">
                          {record.timestamp.toLocaleDateString("id-ID")} -{" "}
                          {record.timestamp.toLocaleTimeString("id-ID", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      <p className="font-medium text-white">{record.description}</p>
                      <p className="text-sm text-white/70 mt-1">{record.details}</p>
                      {record.changedFields && Object.keys(record.changedFields).length > 0 && (
                        <div className="mt-3 pt-3 border-t border-white/10">
                          <p className="text-xs font-semibold text-white mb-2">Perubahan:</p>
                          <div className="space-y-1">
                            {Object.entries(record.changedFields).map(([field, change]) => (
                              <div key={field} className="text-xs text-white/70">
                                <span className="font-medium">{field}:</span> {String(change.old)} →{" "}
                                {String(change.new)}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
