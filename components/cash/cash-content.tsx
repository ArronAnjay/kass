"use client"

import { useState, useEffect } from "react"
import { db } from "@/lib/firebase"
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "firebase/firestore"
import CashTable from "@/components/cash/cash-table"
import CashForm from "@/components/cash/cash-form"
import CashFilter from "@/components/cash/cash-filter"
import { useAuth } from "@/context/AuthContext"
import { logActivity } from "@/lib/activity-logger"
import "./cash.css"

export interface CashRecord {
  id: string
  studentId: string
  studentName: string
  amount: number
  month: string
  year: number
  status: "lunas" | "tidak-lunas"
  notes: string
  recordedDate: Date
  createdBy?: string
}

export default function CashContent() {
  const { userData, user } = useAuth()
  const [records, setRecords] = useState<CashRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingRecord, setEditingRecord] = useState<CashRecord | null>(null)
  const [filterMonth, setFilterMonth] = useState("")
  const [filterYear, setFilterYear] = useState(new Date().getFullYear())
  const [filterStatus, setFilterStatus] = useState<"all" | "lunas" | "tidak-lunas">("all")

  useEffect(() => {
    fetchRecords()
  }, [filterMonth, filterYear, filterStatus])

  const fetchRecords = async () => {
    try {
      setLoading(true)
      const q = collection(db, "cash")
      const querySnapshot = await getDocs(q)
      let recordsList: CashRecord[] = []

      querySnapshot.forEach((docSnapshot) => {
        recordsList.push({
          id: docSnapshot.id,
          ...docSnapshot.data(),
          recordedDate: docSnapshot.data().recordedDate?.toDate() || new Date(),
        } as CashRecord)
      })

      // Apply filters
      if (filterMonth) {
        recordsList = recordsList.filter((r) => r.month === filterMonth && r.year === filterYear)
      } else if (filterYear) {
        recordsList = recordsList.filter((r) => r.year === filterYear)
      }

      if (filterStatus !== "all") {
        recordsList = recordsList.filter((r) => r.status === filterStatus)
      }

      setRecords(recordsList)
    } catch (error) {
      console.error("Error fetching cash records:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveRecord = async (data: Omit<CashRecord, "id" | "recordedDate">) => {
    try {
      const userEmail = userData?.email || user?.email || "Unknown"

      const autoStatus = data.amount >= 4900 ? ("lunas" as const) : ("tidak-lunas" as const)
      const recordToSave = {
        ...data,
        status: autoStatus,
      }

      if (editingRecord) {
        const docRef = doc(db, "cash", editingRecord.id)
        await updateDoc(docRef, {
          ...recordToSave,
          createdBy: userEmail,
        })
        // Log cash update
        if (userData || user) {
          await logActivity(
            "cash_update",
            `Kas diperbarui: ${data.studentName}`,
            `Rp${data.amount?.toLocaleString("id-ID")} untuk ${data.month} ${data.year}`,
            userData?.id || user?.uid || "",
            userEmail,
            {
              amount: { old: editingRecord.amount, new: data.amount },
              status: { old: editingRecord.status, new: recordToSave.status },
            },
          )
        }
      } else {
        await addDoc(collection(db, "cash"), {
          ...recordToSave,
          recordedDate: new Date(),
          createdBy: userEmail,
        })
        // Log cash creation
        if (userData || user) {
          await logActivity(
            "cash_create",
            `Kas masuk ditambahkan: ${data.studentName}`,
            `Rp${data.amount?.toLocaleString("id-ID")} untuk ${data.month} ${data.year}`,
            userData?.id || user?.uid || "",
            userEmail,
          )
        }
      }
      await fetchRecords()
      setShowForm(false)
      setEditingRecord(null)
    } catch (error) {
      console.error("Error saving cash record:", error)
    }
  }

  const handleDeleteRecord = async (id: string) => {
    if (confirm("Yakin ingin menghapus data kas ini?")) {
      try {
        const recordToDelete = records.find((r) => r.id === id)
        const userEmail = userData?.email || user?.email || "Unknown"

        await deleteDoc(doc(db, "cash", id))
        // Log cash deletion
        if ((userData || user) && recordToDelete) {
          await logActivity(
            "cash_delete",
            `Kas dihapus: ${recordToDelete.studentName}`,
            `Rp${recordToDelete.amount?.toLocaleString("id-ID")}`,
            userData?.id || user?.uid || "",
            userEmail,
          )
        }
        await fetchRecords()
      } catch (error) {
        console.error("Error deleting record:", error)
      }
    }
  }

  const totalAmount = records.reduce((sum, r) => sum + r.amount, 0)
  const lunasPembayaran = records.filter((r) => r.status === "lunas").length
  const tunggakanPembayaran = records.filter((r) => r.status === "tidak-lunas").length

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Data Kas Masuk</h1>
          <p className="text-muted-foreground">Catatan setoran kas</p>
        </div>
        <button
          onClick={() => {
            setEditingRecord(null)
            setShowForm(!showForm)
          }}
          className="t2 bg-primary text-primary-foreground px-6 py-2 rounded-lg hover:bg-primary/90 transition-colors font-medium"
        >
          {showForm ? "Batal" : "Tambah Setoran"}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="base bg-card rounded-lg border border-border p-4">
          <p className="text-sm text-muted-foreground mb-2">Total Kas Masuk</p>
          <p className="text-2xl font-bold text-primary">Rp{totalAmount.toLocaleString("id-ID")}</p>
        </div>
        <div className="base bg-card rounded-lg border border-border p-4">
          <p className="text-sm text-muted-foreground mb-2">Pembayaran Lunas</p>
          <p className="text-2xl font-bold text-accent">{lunasPembayaran}</p>
        </div>
        <div className="base bg-card rounded-lg border border-border p-4">
          <p className="text-sm text-muted-foreground mb-2">Tidak Lunas</p>
          <p className="text-2xl font-bold text-destructive">{tunggakanPembayaran}</p>
        </div>
      </div>

      {showForm && (
        <CashForm
          record={editingRecord}
          onSave={handleSaveRecord}
          onCancel={() => {
            setShowForm(false)
            setEditingRecord(null)
          }}
        />
      )}

      <CashFilter
        filterMonth={filterMonth}
        filterYear={filterYear}
        filterStatus={filterStatus}
        onMonthChange={setFilterMonth}
        onYearChange={setFilterYear}
        onStatusChange={setFilterStatus}
      />

      <div className="base bg-card rounded-lg border border-border p-6">
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary mx-auto"></div>
          </div>
        ) : (
          <CashTable
            records={records}
            onEdit={(record) => {
              setEditingRecord(record)
              setShowForm(true)
            }}
            onDelete={handleDeleteRecord}
          />
        )}
      </div>
    </div>
  )
}
