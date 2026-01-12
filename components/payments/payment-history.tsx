"use client"

import type { Payment } from "./payment-content"
import { useState } from "react"
import "./payment.css"

interface PaymentHistoryProps {
  payments: Payment[]
  loading: boolean
}

export default function PaymentHistory({ payments, loading }: PaymentHistoryProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const updatePaymentStatus = async (paymentId: string, newStatus: string) => {
    try {
      setUpdatingId(paymentId)
      const response = await fetch("/api/payments/update-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentId, newStatus }),
      })

      const data = await response.json()
      if (data.success) {
        alert("Status pembayaran berhasil diperbarui!")
        // Refresh halaman untuk melihat perubahan
        window.location.reload()
      } else {
        alert("Gagal memperbarui status: " + data.error)
      }
    } catch (error) {
      console.error("Error updating status:", error)
      alert("Terjadi kesalahan saat memperbarui status")
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <div className="base bg-card rounded-lg border border-border p-6">
      <h2 className="text-xl font-semibold text-foreground mb-4">Riwayat Pembayaran</h2>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary mx-auto"></div>
        </div>
      ) : payments.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">Belum ada pembayaran tercatat</div>
      ) : (
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {payments.map((payment) => (
            <div key={payment.id} className="bg-muted/30 rounded-lg border border-border/50">
              <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-semibold text-foreground">{payment.studentName || "Siswa Tidak Diketahui"}</p>
                    <p className="text-xs text-muted-foreground">{payment.receiptNumber || "-"}</p>
                  </div>
                  <div className="flex gap-2">
                    <span
                      className={`text-xs font-medium px-2 py-1 rounded ${
                        payment.paymentMethod === "tunai"
                          ? "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400"
                          : "bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-400"
                      }`}
                    >
                      {payment.paymentMethod === "tunai" ? "Tunai" : "QRIS"}
                    </span>
                    <span
                      className={`text-xs font-medium px-2 py-1 rounded ${
                        payment.status === "berhasil"
                          ? "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400"
                          : "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400"
                      }`}
                    >
                      {payment.status === "berhasil" ? "Berhasil" : "Menunggu"}
                    </span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-sm text-muted-foreground">
                    {payment.date ? new Date(payment.date).toLocaleDateString("id-ID") : "-"}
                  </p>
                  <p className="font-bold text-primary">
                    Rp{payment.amount ? payment.amount.toLocaleString("id-ID") : "0"}
                  </p>
                </div>
                {payment.notes && <p className="text-xs text-muted-foreground mt-2">{payment.notes}</p>}

                {payment.proofUrl && (
                  <button
                    onClick={() => setExpandedId(expandedId === payment.id ? null : payment.id)}
                    className="bb2 text-xs text-primary  mt-2"
                  >
                    {expandedId === payment.id ? "Sembunyikan bukti" : "Lihat bukti pembayaran"}
                  </button>
                )}

                {payment.paymentMethod === "qris" && payment.status === "menunggu" && (
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => updatePaymentStatus(payment.id, "berhasil")}
                      disabled={updatingId === payment.id}
                      className="flex-1 text-xs font-medium bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded disabled:opacity-50 transition-colors"
                    >
                      {updatingId === payment.id ? "Mengupdate..." : "✓ Konfirmasi Pembayaran"}
                    </button>
                  </div>
                )}
              </div>

              {expandedId === payment.id && payment.proofUrl && (
                <div className="bg-muted/20 p-4 border-t border-border/50">
                  <p className="text-xs font-medium text-muted-foreground mb-2">Bukti Pembayaran:</p>
                  <img
                    src={payment.proofUrl || "/placeholder.svg"}
                    alt="Bukti pembayaran"
                    className="max-w-full h-auto rounded-lg"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
