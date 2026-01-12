"use client"

import type { CashRecord } from "./cash-content"
import"./cash.css"

interface CashTableProps {
  records: CashRecord[]
  onEdit: (record: CashRecord) => void
  onDelete: (id: string) => void
}

export default function CashTable({ records, onEdit, onDelete }: CashTableProps) {
  if (records.length === 0) {
    return <div className="text-center py-8 text-muted-foreground">Tidak ada data kas</div>
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border">
            <th className="px-4 py-3 text-left font-semibold text-foreground">Nama Siswa</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Jumlah</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Bulan/Tahun</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Status</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Catatan</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Dicatat Oleh</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {records.map((record) => (
            <tr key={record.id} className="border-b border-border hover:bg-muted/50 transition-colors">
              <td className="px-4 py-3 text-foreground">{record.studentName}</td>
              <td className="px-4 py-3 text-foreground font-semibold text-green-400">
                Rp {record.amount.toLocaleString("id-ID")}
              </td>
              <td className="px-4 py-3 text-foreground">
                {record.month} {record.year}
              </td>
              <td className="px-4 py-3">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    record.amount >= 5000 ? "bg-green-500/30 text-green-300" : "bg-red-500/30 text-red-300"
                  }`}
                >
                  {record.amount >= 5000 ? "Lunas" : "Tidak Lunas"}
                </span>
              </td>
              <td className="px-4 py-3 text-foreground text-xs">{record.notes}</td>
              <td className="px-4 py-3 text-foreground text-xs">{record.createdBy || "-"}</td>
              <td className="px-4 py-3 flex gap-2">
                <button onClick={() => onEdit(record)} className="b11 text-primary  text-sm font-medium">
                  Edit
                </button>
                <button
                  onClick={() => onDelete(record.id)}
                  className="b2 text-destructive  text-sm font-medium"
                >
                  Hapus
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
