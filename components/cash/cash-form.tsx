"use client"

import type React from "react"
import { CustomSelect } from "@/components/ui/custom-select"
import { useState, useEffect } from "react"
import type { CashRecord } from "./cash-content"
import { db } from "@/lib/firebase"
import { collection, getDocs } from "firebase/firestore"

interface CashFormProps {
  record: CashRecord | null
  onSave: (data: Omit<CashRecord, "id" | "recordedDate">) => Promise<void>
  onCancel: () => void
}

export default function CashForm({ record, onSave, onCancel }: CashFormProps) {
  const [students, setStudents] = useState<Array<{ id: string; name: string }>>([])
  const [formData, setFormData] = useState({
    studentId: "",
    studentName: "",
    amount: 0,
    month: "",
    year: new Date().getFullYear(),
    status: "tidak-lunas" as "lunas" | "tidak-lunas",
    notes: "",
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchStudents()
  }, [])

  useEffect(() => {
    if (record) {
      setFormData({
        studentId: record.studentId,
        studentName: record.studentName,
        amount: record.amount,
        month: record.month,
        year: record.year,
        status: record.status,
        notes: record.notes,
      })
    }
  }, [record])

  const fetchStudents = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "students"))
      const studentsList: Array<{ id: string; name: string }> = []
      querySnapshot.forEach((doc) => {
        studentsList.push({
          id: doc.id,
          name: doc.data().name,
        })
      })
      setStudents(studentsList.sort((a, b) => a.name.localeCompare(b.name)))
    } catch (error) {
      console.error("Error fetching students:", error)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target
    let newValue = type === "number" ? Number(value) : value

    if (name === "amount") {
      newValue = Number(value)
      setFormData((prev) => ({
        ...prev,
        amount: newValue as number,
        status: (newValue as number) >= 5000 ? "lunas" : "tidak-lunas",
      }))
      return
    }

    setFormData((prev) => ({
      ...prev,
      [name]: newValue,
    }))
  }

  const handleStudentChange = (studentId: string) => {
    const selectedStudent = students.find((s) => s.id === studentId)
    setFormData((prev) => ({
      ...prev,
      studentId: studentId,
      studentName: selectedStudent?.name || "",
    }))
  }

  const handleMonthChange = (month: string) => {
    setFormData((prev) => ({ ...prev, month }))
  }

  const handleStatusChange = (status: string) => {
    setFormData((prev) => ({
      ...prev,
      status: status as "lunas" | "tidak-lunas",
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await onSave(formData)
    } catch (error) {
      console.error("Error saving record:", error)
    } finally {
      setLoading(false)
    }
  }

  const months = [
    { value: "Januari", label: "Januari" },
    { value: "Februari", label: "Februari" },
    { value: "Maret", label: "Maret" },
    { value: "April", label: "April" },
    { value: "Mei", label: "Mei" },
    { value: "Juni", label: "Juni" },
    { value: "Juli", label: "Juli" },
    { value: "Agustus", label: "Agustus" },
    { value: "September", label: "September" },
    { value: "Oktober", label: "Oktober" },
    { value: "November", label: "November" },
    { value: "Desember", label: "Desember" },
  ]

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <h2 className="text-xl font-semibold text-foreground mb-4">
        {record ? "Edit Setoran Kas" : "Tambah Setoran Kas"}
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CustomSelect
            label="Siswa"
            options={students.map((s) => ({ value: s.id, label: s.name }))}
            value={formData.studentId}
            onChange={handleStudentChange}
            placeholder="Pilih Siswa"
            required
          />

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Jumlah (Rp)</label>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              placeholder="Masukkan jumlah"
              required
              min="0"
              className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <CustomSelect
            label="Bulan"
            options={months}
            value={formData.month}
            onChange={handleMonthChange}
            placeholder="Pilih Bulan"
            required
          />

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Tahun</label>
            <input
              type="number"
              name="year"
              value={formData.year}
              onChange={handleChange}
              min="2020"
              max={new Date().getFullYear() + 1}
              className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <CustomSelect
            label="Status"
            options={[
              { value: "lunas", label: "Lunas" },
              { value: "tidak-lunas", label: "Tidak Lunas" },
            ]}
            value={formData.status}
            onChange={handleStatusChange}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Catatan</label>
          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            placeholder="Catatan tambahan (opsional)"
            rows={3}
            className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="b3 bg-primary text-primary-foreground px-6 py-2 rounded-lg hover:bg-primary/90 disabled:opacity-50 transition-colors font-medium"
          >
            {loading ? "Menyimpan..." : "Simpan"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="b4 bg-muted text-foreground px-6 py-2 rounded-lg hover:bg-muted/80 transition-colors font-medium"
          >
            Batal
          </button>
        </div>
      </form>
    </div>
  )
}
