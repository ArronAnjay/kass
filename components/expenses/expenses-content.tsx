"use client"

import { useState, useEffect } from "react"
import { db } from "@/lib/firebase"
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "firebase/firestore"
import ExpenseTable from "@/components/expenses/expense-table"
import ExpenseForm from "@/components/expenses/expense-form"
import { useAuth } from "@/context/AuthContext"
import { logActivity } from "@/lib/activity-logger"
import { auth } from "@/lib/firebase"

export interface Expense {
  id: string
  description: string
  category: "kegiatan" | "makanan" | "transportasi" | "material" | "lainnya"
  amount: number
  date: Date
  approvalStatus: "pending" | "approved" | "rejected"
  approvedBy?: string
  notes: string
  createdBy?: string
}

export default function ExpensesContent() {
  const { userData } = useAuth()
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)

  useEffect(() => {
    fetchExpenses()
  }, [])

  const fetchExpenses = async () => {
    try {
      setLoading(true)
      const q = collection(db, "expenses")
      const querySnapshot = await getDocs(q)
      const expensesList: Expense[] = []

      querySnapshot.forEach((docSnapshot) => {
        const data = docSnapshot.data()
        const date = data.date?.toDate ? data.date.toDate() : data.date instanceof Date ? data.date : new Date()
        const amount = typeof data.amount === "number" ? data.amount : 0

        expensesList.push({
          id: docSnapshot.id,
          ...data,
          date,
          amount,
        } as Expense)
      })

      // Sort by date descending
      expensesList.sort((a, b) => b.date.getTime() - a.date.getTime())
      setExpenses(expensesList)
    } catch (error) {
      console.error("Error fetching expenses:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveExpense = async (data: Omit<Expense, "id">) => {
    try {
      const cleanData = Object.fromEntries(Object.entries(data).filter(([_, value]) => value !== undefined))

      let userEmail = "Unknown"
      if (userData?.email) {
        userEmail = userData.email
      } else if (auth.currentUser?.email) {
        userEmail = auth.currentUser.email
      }
      console.log("[v0] Saving expense with userEmail:", userEmail, "userData:", userData)

      if (editingExpense) {
        const docRef = doc(db, "expenses", editingExpense.id)
        await updateDoc(docRef, {
          ...cleanData,
          date: new Date(data.date),
          createdBy: editingExpense.createdBy || userEmail,
        })
        if (userData) {
          await logActivity(
            "expense_update",
            `Pengeluaran diperbarui: ${data.description}`,
            `Rp${data.amount?.toLocaleString("id-ID")} (${data.category})`,
            userData.id,
            userData.email,
            {
              amount: { old: editingExpense.amount, new: data.amount },
              category: { old: editingExpense.category, new: data.category },
            },
          )
        }
      } else {
        await addDoc(collection(db, "expenses"), {
          ...cleanData,
          date: new Date(data.date),
          createdAt: new Date(),
          createdBy: userEmail,
        })
        if (userData) {
          await logActivity(
            "expense_create",
            `Pengeluaran ditambahkan: ${data.description}`,
            `Rp${data.amount?.toLocaleString("id-ID")} (${data.category})`,
            userData.id,
            userData.email,
          )
        }
      }
      await fetchExpenses()
      setShowForm(false)
      setEditingExpense(null)
    } catch (error) {
      console.error("Error saving expense:", error)
    }
  }

  const handleDeleteExpense = async (id: string) => {
    if (confirm("Yakin ingin menghapus pengeluaran ini?")) {
      try {
        const expenseToDelete = expenses.find((e) => e.id === id)
        await deleteDoc(doc(db, "expenses", id))
        if (userData && expenseToDelete) {
          await logActivity(
            "expense_delete",
            `Pengeluaran dihapus: ${expenseToDelete.description}`,
            `Rp${expenseToDelete.amount?.toLocaleString("id-ID")}`,
            userData.id,
            userData.email,
          )
        }
        await fetchExpenses()
      } catch (error) {
        console.error("Error deleting expense:", error)
      }
    }
  }

  const handleApprove = async (id: string) => {
    try {
      const expenseToApprove = expenses.find((e) => e.id === id)
      const docRef = doc(db, "expenses", id)

      let approverEmail = "Unknown"
      if (userData?.email) {
        approverEmail = userData.email
      } else if (auth.currentUser?.email) {
        approverEmail = auth.currentUser.email
      }
      console.log("[v0] Approving expense with approverEmail:", approverEmail)

      await updateDoc(docRef, {
        approvalStatus: "approved",
        approvedBy: approverEmail,
      })
      if (userData && expenseToApprove) {
        await logActivity(
          "expense_approve",
          `Pengeluaran disetujui: ${expenseToApprove.description}`,
          `Rp${expenseToApprove.amount?.toLocaleString("id-ID")}`,
          userData.id,
          userData.email,
        )
      }
      await fetchExpenses()
    } catch (error) {
      console.error("Error approving expense:", error)
    }
  }

  const totalExpenses = expenses.reduce((sum, e) => sum + (typeof e.amount === "number" ? e.amount : 0), 0)
  const approvedExpenses = expenses
    .filter((e) => e.approvalStatus === "approved")
    .reduce((sum, e) => sum + (typeof e.amount === "number" ? e.amount : 0), 0)
  const pendingExpenses = expenses.filter((e) => e.approvalStatus === "pending").length

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Data Pengeluaran</h1>
          <p className="text-muted-foreground">Semua pengeluaran kas kelas</p>
        </div>
        <button
          onClick={() => {
            setEditingExpense(null)
            setShowForm(!showForm)
          }}
          className="t1 bg-primary text-primary-foreground px-6 py-2 rounded-lg hover:bg-primary/90 transition-colors font-medium"
        >
          {showForm ? "Batal" : "Tambah Pengeluaran"}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="base bg-card rounded-lg border border-border p-4">
          <p className="text-sm text-muted-foreground mb-2">Total Pengeluaran</p>
          <p className="text-2xl font-bold text-destructive">Rp{totalExpenses.toLocaleString("id-ID")}</p>
        </div>
        <div className="base bg-card rounded-lg border border-border p-4">
          <p className="text-sm text-muted-foreground mb-2">Disetujui</p>
          <p className="text-2xl font-bold text-accent">Rp{approvedExpenses.toLocaleString("id-ID")}</p>
        </div>
        <div className="base bg-card rounded-lg border border-border p-4">
          <p className="text-sm text-muted-foreground mb-2">Menunggu Persetujuan</p>
          <p className="text-2xl font-bold text-yellow-500">{pendingExpenses}</p>
        </div>
      </div>

      {showForm && (
        <ExpenseForm
          expense={editingExpense}
          onSave={handleSaveExpense}
          onCancel={() => {
            setShowForm(false)
            setEditingExpense(null)
          }}
        />
      )}

      <div className="base bg-card rounded-lg border border-border p-6">
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary mx-auto"></div>
          </div>
        ) : (
          <ExpenseTable
            expenses={expenses}
            onEdit={(expense) => {
              setEditingExpense(expense)
              setShowForm(true)
            }}
            onDelete={handleDeleteExpense}
            onApprove={handleApprove}
          />
        )}
      </div>
    </div>
  )
}
