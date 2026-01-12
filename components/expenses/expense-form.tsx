"use client"

import type React from "react"
import { CustomSelect } from "@/components/ui/custom-select"
import { useState } from "react"
import type { Expense } from "./expenses-content"

interface ExpenseFormProps {
  expense: Expense | null
  onSave: (data: Omit<Expense, "id">) => void
  onCancel: () => void
}

export default function ExpenseForm({ expense, onSave, onCancel }: ExpenseFormProps) {
  const [formData, setFormData] = useState({
    description: expense?.description || "",
    category: expense?.category || "kegiatan",
    amount: expense?.amount.toString() || "",
    date: expense?.date.toISOString().split("T")[0] || new Date().toISOString().split("T")[0],
    notes: expense?.notes || "",
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors[name]
        return newErrors
      })
    }
  }

  const handleCategoryChange = (category: string) => {
    setFormData((prev) => ({ ...prev, category }))
    if (errors.category) {
      setErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors.category
        return newErrors
      })
    }
  }

  const validate = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.description.trim()) {
      newErrors.description = "Keterangan harus diisi"
    }
    if (!formData.amount || Number.parseFloat(formData.amount) <= 0) {
      newErrors.amount = "Jumlah harus lebih dari 0"
    }
    if (!formData.date) {
      newErrors.date = "Tanggal harus diisi"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!validate()) return

    const expenseData: Omit<Expense, "id"> = {
      description: formData.description,
      category: formData.category as "kegiatan" | "makanan" | "transportasi" | "material" | "lainnya",
      amount: Number.parseFloat(formData.amount),
      date: new Date(formData.date),
      approvalStatus: expense?.approvalStatus || "pending",
      notes: formData.notes,
    }

    // Only include approvedBy if it exists
    if (expense?.approvedBy) {
      expenseData.approvedBy = expense.approvedBy
    }

    onSave(expenseData)
  }

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <h3 className="text-lg font-semibold text-foreground mb-4">
        {expense ? "Edit Pengeluaran" : "Tambah Pengeluaran"}
      </h3>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-foreground mb-1">Keterangan</label>
          <input
            type="text"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Contoh: Pembelian ATK untuk kelas"
            className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
          {errors.description && <p className="text-xs text-red-500 mt-1">{errors.description}</p>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <CustomSelect
              label="Kategori"
              options={[
                { value: "kegiatan", label: "Kegiatan" },
                { value: "makanan", label: "Makanan" },
                { value: "transportasi", label: "Transportasi" },
                { value: "material", label: "Material" },
                { value: "lainnya", label: "Lainnya" },
              ]}
              value={formData.category}
              onChange={handleCategoryChange}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Jumlah (Rp)</label>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              placeholder="0"
              min="0"
              step="1000"
              className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {errors.amount && <p className="text-xs text-red-500 mt-1">{errors.amount}</p>}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">Tanggal</label>
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
          {errors.date && <p className="text-xs text-red-500 mt-1">{errors.date}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">Catatan (Opsional)</label>
          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            placeholder="Tambahkan catatan tambahan..."
            rows={3}
            className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
          />
        </div>

        <div className="flex gap-2 justify-end pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border border-border rounded-lg text-foreground hover:bg-muted transition-colors"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium"
          >
            {expense ? "Update" : "Simpan"}
          </button>
        </div>
      </form>
    </div>
  )
}
