"use client"

import type { StudentDisplay, PaymentInfo } from "./display-content"
import { formatCurrency } from "@/lib/currency-formatter"

interface DisplayCardProps {
  student: StudentDisplay
  paymentInfo?: PaymentInfo
}

export default function DisplayCard({ student, paymentInfo }: DisplayCardProps) {
  const currentMonthPaid = paymentInfo?.currentMonthPaid || 0
  const totalPaid = paymentInfo?.totalPaid || 0
  const status = paymentInfo?.currentMonthStatus || "Tidak Lunas"

  return (
    <div className="backdrop-blur-md bg-white/10 border border-white/20 rounded-xl p-6 hover:border-white/40 transition-all duration-300 hover:shadow-lg">
      {/* Student Info */}
      <div className="mb-4 pb-4 border-b border-white/20">
        <h3 className="text-lg font-bold text-foreground">{student.name}</h3>
        <p className="text-sm text-white/70">NIS: {student.nis}</p>
        <p className="text-sm text-white/70">Kelas: {student.class}</p>
        <p className="text-sm text-white/70">Kontak: {student.contact}</p>
      </div>

      {/* Status Badge */}
      <div className="mb-4">
        <p className="text-xs text-white/60 mb-2">Status Minggu Ini</p>
        <span
          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
            status === "Lunas"
              ? "bg-green-500/30 border border-green-400/50 text-green-300"
              : "bg-orange-500/30 border border-orange-400/50 text-orange-300"
          }`}
        >
          {status}
        </span>
      </div>

      {/* Payment Info */}
      <div className="space-y-3">
        <div className="bg-white/5 rounded-lg p-3">
          <p className="text-xs text-white/60">Pembayaran Minggu Ini</p>
          <p className="text-lg font-bold text-foreground">{formatCurrency(currentMonthPaid)}</p>
        </div>

        <div className="bg-white/5 rounded-lg p-3">
          <p className="text-xs text-white/60">Total Pembayaran</p>
          <p className="text-lg font-bold text-foreground">{formatCurrency(totalPaid)}</p>
        </div>
      </div>

      {/* Status Indicator */}
      <div className="mt-4 pt-4 border-t border-white/20">
        <span
          className={`text-xs px-2 py-1 rounded ${
            student.active
              ? "bg-blue-500/30 border border-blue-400/50 text-blue-300"
              : "bg-gray-500/30 border border-gray-400/50 text-gray-300"
          }`}
        >
          {student.active ? "Aktif" : "Tidak Aktif"}
        </span>
      </div>
    </div>
  )
}
