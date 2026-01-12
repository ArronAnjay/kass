"use client"

import type React from "react"
import { CustomSelect } from "@/components/ui/custom-select"
import { useState, useEffect } from "react"
import { db } from "@/lib/firebase"
import { collection, getDocs } from "firebase/firestore"
import QRCodeComponent from "@/components/payments/qr-code"
import { uploadToCloudinary } from "@/lib/cloudinary-utils"
import "./payment.css"

interface PaymentFormProps {
  onPaymentSubmit: (
    studentId: string,
    studentName: string,
    amount: number,
    paymentMethod: "tunai" | "qris",
    date: Date,
    notes: string,
    proofUrl?: string,
  ) => Promise<string>
}

export default function PaymentForm({ onPaymentSubmit }: PaymentFormProps) {
  const [students, setStudents] = useState<Array<{ id: string; name: string }>>([])
  const [formData, setFormData] = useState({
    studentId: "",
    studentName: "",
    amount: 1000,
    paymentMethod: "tunai" as "tunai" | "qris",
    date: new Date().toISOString().split("T")[0],
    notes: "",
  })
  const [loading, setLoading] = useState(false)
  const [receiptNumber, setReceiptNumber] = useState<string | null>(null)
  const [proofFile, setProofFile] = useState<File | null>(null)
  const [proofPreview, setProofPreview] = useState<string | null>(null)
  const [uploadingProof, setUploadingProof] = useState(false)

  useEffect(() => {
    fetchStudents()
  }, [])

  const fetchStudents = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "students"))
      const studentsList: Array<{ id: string; name: string }> = []
      querySnapshot.forEach((doc) => {
        if (doc.data().active !== false) {
          studentsList.push({
            id: doc.id,
            name: doc.data().name,
          })
        }
      })
      setStudents(studentsList.sort((a, b) => a.name.localeCompare(b.name)))
    } catch (error) {
      console.error("Error fetching students:", error)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: name === "amount" ? Number(value) : value,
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

  const handleAmountQuickSelect = (amount: number) => {
    setFormData((prev) => ({
      ...prev,
      amount,
    }))
  }

  const handleProofUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setProofFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setProofPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const uploadProofToCloudinary = async (): Promise<string | undefined> => {
    if (!proofFile) return undefined
    try {
      setUploadingProof(true)
      console.log("[v0] Starting Cloudinary upload")
      const url = await uploadToCloudinary(proofFile)
      console.log("[v0] Cloudinary upload successful:", url)
      return url
    } catch (error) {
      console.error("[v0] Error uploading to Cloudinary:", error)
      throw error
    } finally {
      setUploadingProof(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const date = new Date(formData.date)

      let proofUrl: string | undefined = undefined
      if (formData.paymentMethod === "qris" && proofFile) {
        proofUrl = await uploadProofToCloudinary()
      }

      const receipt = await onPaymentSubmit(
        formData.studentId,
        formData.studentName,
        formData.amount,
        formData.paymentMethod,
        date,
        formData.notes,
        proofUrl,
      )
      setReceiptNumber(receipt)
      // Reset form
      setFormData({
        studentId: "",
        studentName: "",
        amount: 1000,
        paymentMethod: "tunai",
        date: new Date().toISOString().split("T")[0],
        notes: "",
      })
      setProofFile(null)
      setProofPreview(null)
      // Auto-hide receipt after 5 seconds
      setTimeout(() => setReceiptNumber(null), 5000)
    } catch (error) {
      console.error("Error processing payment:", error)
      alert("Gagal memproses pembayaran")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="base space-y-6">
      <div className="base bg-card rounded-lg border border-border p-6">
        <h2 className="text-xl font-semibold text-foreground mb-4">Form Pembayaran</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <CustomSelect
              label="Pilih Siswa"
              options={students.map((s) => ({ value: s.id, label: s.name }))}
              value={formData.studentId}
              onChange={handleStudentChange}
              placeholder="-- Pilih Siswa --"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Nominal Pembayaran (Rp)</label>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              min="1000"
              step="1000"
              required
              className="b1 w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <div className="mt-3 grid grid-cols-3 gap-2">
              {[5000, 10000, 100000].map((amount) => (
                <button
                  key={amount}
                  type="button"
                  onClick={() => handleAmountQuickSelect(amount)}
                  className="bb px-3 py-2 text-xs font-medium border border-border rounded-lg hover:bg-muted transition-colors"
                >
                  Rp{(amount / 1000).toLocaleString("id-ID")}K
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Tanggal Pembayaran</label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
              className="b1 w-full px-4 py-2 rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Metode Pembayaran</label>
            <div className="grid grid-cols-2 gap-3">
              <label className="b1 flex items-center rounded-lg p-3 cursor-pointer hover:bg-muted">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="tunai"
                  checked={formData.paymentMethod === "tunai"}
                  onChange={handleChange}
                  className="mr-2"
                />
                <span className="text-sm font-medium">Tunai</span>
              </label>
              <label className="b1 flex items-center rounded-lg p-3 cursor-pointer hover:bg-muted">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="qris"
                  checked={formData.paymentMethod === "qris"}
                  onChange={handleChange}
                  className="mr-2"
                />
                <span className="text-sm font-medium">QRIS</span>
              </label>
            </div>
          </div>

          {formData.paymentMethod === "qris" && (
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
              <div className="flex items-start gap-2 mb-3">
                <span className="text-lg">⏳</span>
                <div>
                  <h4 className="font-semibold text-yellow-800 dark:text-yellow-300">Status: Menunggu Pembayaran</h4>
                  <p className="text-sm text-yellow-700 dark:text-yellow-400 mt-1">
                    Scan QR Code di bawah untuk melakukan pembayaran
                  </p>
                </div>
              </div>
            </div>
          )}

          {formData.paymentMethod === "qris" && (
            <div className="bg-muted/30 rounded-lg p-4 border border-border/50">
              <p className="text-sm font-medium text-foreground mb-3">Scan QR Code untuk membayar</p>
              <QRCodeComponent amount={formData.amount} />
            </div>
          )}

          {formData.paymentMethod === "qris" && (
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Upload Bukti Pembayaran</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleProofUpload}
                className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
              />
              {proofPreview && (
                <div className="mt-3">
                  <p className="text-xs text-muted-foreground mb-2">Preview Bukti:</p>
                  <img
                    src={proofPreview || "/placeholder.svg"}
                    alt="Preview"
                    className="max-w-full h-32 object-cover rounded-lg"
                  />
                </div>
              )}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Catatan (Opsional)</label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Catatan tambahan..."
              rows={2}
              className="b1 w-full px-4 py-2 rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <button
            type="submit"
            disabled={
              loading || uploadingProof || !formData.studentId || (formData.paymentMethod === "qris" && !proofFile)
            }
            className="bayar w-full bg-primary text-primary-foreground px-6 py-3 rounded-lg hover:bg-primary/90 disabled:opacity-50 transition-colors font-semibold"
          >
            {loading || uploadingProof ? "Memproses..." : "Konfirmasi Pembayaran"}
          </button>
        </form>
      </div>

      {receiptNumber && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
          <h3 className="font-semibold text-green-800 dark:text-green-400 mb-2">Pembayaran Berhasil!</h3>
          <p className="text-sm text-green-700 dark:text-green-300">
            No. Bukti: <span className="font-mono font-bold">{receiptNumber}</span>
          </p>
          <p className="text-sm text-green-700 dark:text-green-300">Siswa: {formData.studentName}</p>
          <p className="text-sm text-green-700 dark:text-green-300">
            Jumlah: Rp{formData.amount.toLocaleString("id-ID")}
          </p>
        </div>
      )}
    </div>
  )
}
