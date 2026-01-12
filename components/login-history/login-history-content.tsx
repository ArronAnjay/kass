"use client"

import { useState, useEffect } from "react"
import { collection, query, orderBy, onSnapshot, type QueryConstraint } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { useAuth } from "@/context/AuthContext"
import LoginHistoryTable from "./login-history-table"

interface LoginRecord {
  id: string
  userId: string
  email: string
  loginTime?: any
  timestamp: string
}

export default function LoginHistoryContent() {
  const [loginHistory, setLoginHistory] = useState<LoginRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { user } = useAuth()

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }

    try {
      const constraints: QueryConstraint[] = [orderBy("timestamp", "desc")]
      const q = query(collection(db, "loginHistory"), ...constraints)

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const records: LoginRecord[] = []
        snapshot.forEach((doc) => {
          records.push({
            id: doc.id,
            ...doc.data(),
          } as LoginRecord)
        })
        setLoginHistory(records)
        setError(null)
      })

      setLoading(false)
      return () => unsubscribe()
    } catch (err) {
      console.error("Error fetching login history:", err)
      setError("Gagal mengambil riwayat login")
      setLoading(false)
    }
  }, [user])

  if (!user) {
    return <div className="text-center py-8 text-slate-400">Silakan login terlebih dahulu</div>
  }

  return (
    <div className="bg-slate-800 rounded-lg border border-slate-700 p-6">
      {error && (
        <div className="bg-red-500/10 border border-red-500 text-red-400 px-4 py-3 rounded-lg mb-4">{error}</div>
      )}

      {loading ? (
        <div className="text-center py-8 text-slate-400">Memuat data...</div>
      ) : loginHistory.length === 0 ? (
        <div className="text-center py-8 text-slate-400">Belum ada riwayat login</div>
      ) : (
        <LoginHistoryTable records={loginHistory} />
      )}

      <div className="mt-4 text-xs text-slate-400 bg-slate-900 rounded p-3">
        Total login records: {loginHistory.length}
      </div>
    </div>
  )
}
