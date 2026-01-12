"use client"

import { useState, useEffect } from "react"
import { db } from "@/lib/firebase"
import { collection, getDocs, addDoc } from "firebase/firestore"
import PaymentForm from "@/components/payments/payment-form"
import PaymentHistory from "@/components/payments/payment-history"

export interface Payment {
  id: string
  studentId: string
  studentName: string
  amount: number
  paymentMethod: "tunai" | "qris"
  date: Date
  receiptNumber: string
  notes?: string
  status: "menunggu" | "berhasil"
  proofUrl?: string
}

export default function PaymentContent() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [lastPaymentNumber, setLastPaymentNumber] = useState(0)

  useEffect(() => {
    fetchPayments()
  }, [])

  const fetchPayments = async () => {
    try {
      setLoading(true)
      const querySnapshot = await getDocs(collection(db, "payments"))
      const paymentsList: Payment[] = []

      querySnapshot.forEach((doc) => {
        const data = doc.data()
        paymentsList.push({
          id: doc.id,
          studentId: data.studentId || "",
          studentName: data.studentName || "",
          amount: data.amount || 0,
          paymentMethod: data.paymentMethod || "tunai",
          date: data.date?.toDate() ? data.date.toDate() : new Date(),
          receiptNumber: data.receiptNumber || "",
          notes: data.notes || "",
          status: data.status || "menunggu",
          proofUrl: data.proofUrl || undefined,
        })
      })

      setPayments(paymentsList.sort((a, b) => b.date.getTime() - a.date.getTime()))
      setLastPaymentNumber(paymentsList.length)
    } catch (error) {
      console.error("Error fetching payments:", error)
    } finally {
      setLoading(false)
    }
  }

  const handlePaymentSubmit = async (
    studentId: string,
    studentName: string,
    amount: number,
    paymentMethod: "tunai" | "qris",
    date: Date,
    notes: string,
    proofUrl?: string,
  ) => {
    try {
      const receiptNumber = `KAS-${new Date().getFullYear()}-${String(lastPaymentNumber + 1).padStart(5, "0")}`

      const paymentStatus = paymentMethod === "tunai" ? "berhasil" : "menunggu"

      const docRef = await addDoc(collection(db, "payments"), {
        studentId,
        studentName,
        amount,
        paymentMethod,
        date,
        receiptNumber,
        notes,
        status: paymentStatus,
        proofUrl: proofUrl || null,
        createdAt: new Date(),
      })

      if (paymentMethod === "tunai") {
        const getWeekInfo = (date: Date) => {
          const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
          const dayNum = d.getUTCDay() || 7
          d.setUTCDate(d.getUTCDate() - dayNum + 1)
          const week = Math.ceil(((d.getTime() - new Date(d.getFullYear(), 0, 1).getTime()) / 86400000 + 1) / 7)
          const weekStart = new Date(d)
          const weekEnd = new Date(d.setUTCDate(d.getUTCDate() + 6))
          return { week, weekStart, weekEnd, year: date.getFullYear() }
        }

        const weekInfo = getWeekInfo(date)

        await addDoc(collection(db, "cash"), {
          studentId,
          studentName,
          amount,
          week: weekInfo.week,
          weekStart: weekInfo.weekStart,
          weekEnd: weekInfo.weekEnd,
          year: weekInfo.year,
          status: "lunas",
          notes: `Pembayaran melalui tunai - ${receiptNumber}`,
          recordedDate: new Date(),
        })
      }

      await fetchPayments()
      return receiptNumber
    } catch (error) {
      console.error("Error processing payment:", error)
      throw error
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Proses Pembayaran</h1>
        <p className="text-muted-foreground">Kelola pembayaran dengan metode Tunai atau QRIS</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <PaymentForm onPaymentSubmit={handlePaymentSubmit} />
        </div>

        <div className="lg:col-span-2">
          <PaymentHistory payments={payments} loading={loading} />
        </div>
      </div>
    </div>
  )
}
