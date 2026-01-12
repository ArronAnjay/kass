"use client"

import { useState, useEffect } from "react"
import { db } from "@/lib/firebase"
import { collection, getDocs, Timestamp } from "firebase/firestore"
import { useAuth } from "@/context/AuthContext"
import DisplayCard from "./display-card"
import DisplayFilter from "./display-filter"

export interface StudentDisplay {
  id: string
  nis: string
  name: string
  class: string
  contact: string
  active: boolean
  createdBy?: string
}

export interface PaymentInfo {
  studentId: string
  currentMonthPaid: number
  currentMonthStatus: "Lunas" | "Tidak Lunas"
  totalPaid: number
}

export default function DisplayContent() {
  const { user } = useAuth()
  const [students, setStudents] = useState<StudentDisplay[]>([])
  const [payments, setPayments] = useState<Map<string, PaymentInfo>>(new Map())
  const [loading, setLoading] = useState(true)
  const [filteredStudents, setFilteredStudents] = useState<StudentDisplay[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedClass, setSelectedClass] = useState("Semua Kelas")
  const [selectedStatus, setSelectedStatus] = useState("Semua Status")

  const classes = ["Semua Kelas", "X PPLG", ]

  useEffect(() => {
    fetchStudentsAndPayments()
  }, [])

  const fetchStudentsAndPayments = async () => {
    try {
      setLoading(true)

      // Fetch students
      const studentsRef = collection(db, "students")
      const studentsSnapshot = await getDocs(studentsRef)
      const studentsData: StudentDisplay[] = []
      studentsSnapshot.forEach((doc) => {
        studentsData.push({
          id: doc.id,
          nis: doc.data().nis || "",
          name: doc.data().name || "",
          class: doc.data().class || "",
          contact: doc.data().contact || "",
          active: doc.data().active !== false,
          createdBy: doc.data().createdBy,
        })
      })
      setStudents(studentsData)

      // Fetch payments
      const currentDate = new Date()
      const getCurrentWeek = (date: Date) => {
        const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
        const dayNum = d.getUTCDay() || 7
        d.setUTCDate(d.getUTCDate() - dayNum + 1)
        return Math.ceil(((d.getTime() - new Date(d.getFullYear(), 0, 1).getTime()) / 86400000 + 1) / 7)
      }
      const currentWeek = getCurrentWeek(currentDate)
      const currentYear = currentDate.getFullYear()

      const paymentsRef = collection(db, "payments")
      const paymentsSnapshot = await getDocs(paymentsRef)

      const paymentMap = new Map<string, PaymentInfo>()

      for (const student of studentsData) {
        let currentWeekPaid = 0
        let totalPaid = 0
        let currentWeekStatus: "Lunas" | "Tidak Lunas" = "Tidak Lunas"

        paymentsSnapshot.forEach((doc) => {
          const payment = doc.data()
          if (payment.studentId === student.id) {
            let paymentDate: Date
            if (payment.date instanceof Timestamp) {
              paymentDate = payment.date.toDate()
            } else if (payment.date instanceof Date) {
              paymentDate = payment.date
            } else if (typeof payment.date === "string") {
              paymentDate = new Date(payment.date)
            } else {
              return
            }

            const paymentWeek = getCurrentWeek(paymentDate)
            const paymentYear = paymentDate.getFullYear()
            const amount = Number(payment.amount) || 0

            totalPaid += amount

            if (paymentWeek === currentWeek && paymentYear === currentYear) {
              currentWeekPaid += amount
            }
          }
        })

        if (currentWeekPaid > 4999) {
          currentWeekStatus = "Lunas"
        }

        paymentMap.set(student.id, {
          studentId: student.id,
          currentMonthPaid: currentWeekPaid,
          currentMonthStatus: currentWeekStatus,
          totalPaid,
        })
      }

      setPayments(paymentMap)
    } catch (error) {
      console.error("Error fetching data:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let filtered = students

    if (selectedClass !== "Semua Kelas") {
      filtered = filtered.filter((student) => student.class === selectedClass)
    }

    if (selectedStatus !== "Semua Status") {
      filtered = filtered.filter((student) => {
        const paymentInfo = payments.get(student.id)
        return paymentInfo?.currentMonthStatus === selectedStatus
      })
    }

    if (searchQuery) {
      filtered = filtered.filter(
        (student) =>
          (student.name?.toLowerCase() ?? "").includes(searchQuery.toLowerCase()) ||
          (student.nis?.toLowerCase() ?? "").includes(searchQuery.toLowerCase()),
      )
    }

    setFilteredStudents(filtered)
  }, [students, selectedClass, searchQuery, selectedStatus])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Display Pembayaran Siswa</h1>
        <p className="text-muted-foreground"></p>
      </div>

      <DisplayFilter
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedClass={selectedClass}
        onClassChange={setSelectedClass}
        classes={classes}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredStudents.map((student) => {
          const paymentInfo = payments.get(student.id)
          return <DisplayCard key={student.id} student={student} paymentInfo={paymentInfo} />
        })}
      </div>

      {filteredStudents.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Tidak ada data siswa yang sesuai dengan filter</p>
        </div>
      )}
    </div>
  )
}
