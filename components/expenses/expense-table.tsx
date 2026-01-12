"use client"

import type { Expense } from "./expenses-content"
import"./expenses.css"

interface ExpenseTableProps {
  expenses: Expense[]
  onEdit: (expense: Expense) => void
  onDelete: (id: string) => void
  onApprove: (id: string) => void
}

export default function ExpenseTable({ expenses, onEdit, onDelete, onApprove }: ExpenseTableProps) {
  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      kegiatan: "Kegiatan",
      makanan: "Makanan",
      transportasi: "Transportasi",
      material: "Material",
      lainnya: "Lainnya",
    }
    return labels[category] || category
  }

  const getStatusBadge = (status: string) => {
    const badges: Record<string, { bg: string; text: string; label: string }> = {
      pending: { bg: "bg-yellow-100", text: "text-yellow-800", label: "Menunggu" },
      approved: { bg: "bg-green-100", text: "text-green-800", label: "Disetujui" },
      rejected: { bg: "bg-red-100", text: "text-red-800", label: "Ditolak" },
    }
    const badge = badges[status] || badges.pending
    return badge
  }

  return (
    <div className="baseoverflow-x-auto">
      <table className="w-full text-sm">
        <thead className="border-b border-border">
          <tr>
            <th className="text-left py-3 px-4 font-semibold text-foreground">Tanggal</th>
            <th className="text-left py-3 px-4 font-semibold text-foreground">Keterangan</th>
            <th className="text-left py-3 px-4 font-semibold text-foreground">Kategori</th>
            <th className="text-right py-3 px-4 font-semibold text-foreground">Jumlah</th>
            <th className="text-center py-3 px-4 font-semibold text-foreground">Status</th>
            <th className="text-left py-3 px-4 font-semibold text-foreground">Dibuat Oleh</th>
            <th className="text-left py-3 px-4 font-semibold text-foreground">Disetujui Oleh</th>
            <th className="text-center py-3 px-4 font-semibold text-foreground">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {expenses.length === 0 ? (
            <tr>
              <td colSpan={8} className=" text-center py-8 text-muted-foreground">
                Belum ada data pengeluaran
              </td>
            </tr>
          ) : (
            expenses.map((expense) => {
              const expenseDate =
                expense.date instanceof Date
                  ? expense.date
                  : typeof expense.date?.toDate === "function"
                    ? expense.date.toDate()
                    : new Date()
              const expenseAmount = typeof expense.amount === "number" ? expense.amount : 0
              const statusBadge = getStatusBadge(expense.approvalStatus)

              return (
                <tr key={expense.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                  <td className="py-3 px-4 text-foreground">{expenseDate.toLocaleDateString("id-ID")}</td>
                  <td className="py-3 px-4 text-foreground">{expense.description || "-"}</td>
                  <td className="py-3 px-4 text-foreground">{getCategoryLabel(expense.category)}</td>
                  <td className="py-3 px-4 text-right text-foreground font-medium">
                    Rp{expenseAmount.toLocaleString("id-ID")}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${statusBadge.bg} ${statusBadge.text}`}
                    >
                      {statusBadge.label}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-foreground text-xs">{expense.createdBy || "-"}</td>
                  <td className="py-3 px-4 text-foreground text-xs">
                    {expense.approvalStatus === "approved" ? expense.approvedBy || "-" : "-"}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <div className="flex gap-2 justify-center">
                      {expense.approvalStatus === "pending" && (
                        <>
                          <button
                            onClick={() => onApprove(expense.id)}
                            className="setuju text-xs px-2 py-1 "
                          >
                            Setujui
                          </button>
                          <button
                            onClick={() => onEdit(expense)}
                            className="edit2 text-xs px-2 py-1 "
                          >
                            Edit
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => onDelete(expense.id)}
                        className="hapus2 text-xs px-2 py-1 "
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })
          )}
        </tbody>
      </table>
    </div>
  )
}
