import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/firebase"
import { collection, doc, updateDoc, getDoc, addDoc } from "firebase/firestore"

export async function POST(request: NextRequest) {
  try {
    const { paymentId, newStatus } = await request.json()

    if (!paymentId || !newStatus) {
      return NextResponse.json({ success: false, error: "Payment ID dan status harus disediakan" }, { status: 400 })
    }

    const paymentRef = doc(db, "payments", paymentId)
    const paymentDoc = await getDoc(paymentRef)

    if (!paymentDoc.exists()) {
      return NextResponse.json({ success: false, error: "Pembayaran tidak ditemukan" }, { status: 404 })
    }

    const paymentData = paymentDoc.data()

    // Update status pembayaran
    await updateDoc(paymentRef, {
      status: newStatus,
      updatedAt: new Date(),
    })

    // Jika status berubah ke "berhasil" dan metode adalah QRIS, tambahkan ke cash record
    if (newStatus === "berhasil" && paymentData.paymentMethod === "qris") {
      const date = paymentData.date?.toDate ? paymentData.date.toDate() : new Date()

      const getWeekInfo = (dateValue: Date) => {
        const d = new Date(Date.UTC(dateValue.getFullYear(), dateValue.getMonth(), dateValue.getDate()))
        const dayNum = d.getUTCDay() || 7
        d.setUTCDate(d.getUTCDate() - dayNum + 1)
        const week = Math.ceil(((d.getTime() - new Date(d.getFullYear(), 0, 1).getTime()) / 86400000 + 1) / 7)
        const weekStart = new Date(d)
        const weekEnd = new Date(d.setUTCDate(d.getUTCDate() + 6))
        return { week, weekStart, weekEnd, year: dateValue.getFullYear() }
      }

      const weekInfo = getWeekInfo(date)

      await addDoc(collection(db, "cash"), {
        studentId: paymentData.studentId,
        studentName: paymentData.studentName,
        amount: paymentData.amount,
        week: weekInfo.week,
        weekStart: weekInfo.weekStart,
        weekEnd: weekInfo.weekEnd,
        year: weekInfo.year,
        status: "lunas",
        notes: `Pembayaran melalui QRIS - ${paymentData.receiptNumber}`,
        recordedDate: new Date(),
      })
    }

    return NextResponse.json({
      success: true,
      message: `Status pembayaran berhasil diubah menjadi ${newStatus}`,
    })
  } catch (error) {
    console.error("[v0] Error updating payment status:", error)
    return NextResponse.json({ success: false, error: "Gagal mengubah status pembayaran" }, { status: 500 })
  }
}
