"use client"

import { useState, useEffect } from "react"
import { db } from "@/lib/firebase"
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from "firebase/firestore"
import StudentTable from "@/components/students/student-table"
import StudentForm from "@/components/students/student-form"
import { useAuth } from "@/context/AuthContext"
import { logActivity } from "@/lib/activity-logger"

export interface Student {
  id: string
  nis: string
  name: string
  class: string
  contact: string
  active: boolean
  createdAt: Date
}

export default function StudentsContent() {
  const { userData } = useAuth()
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingStudent, setEditingStudent] = useState<Student | null>(null)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    fetchStudents()
  }, [])

  const fetchStudents = async () => {
    try {
      setLoading(true)
      const querySnapshot = await getDocs(collection(db, "students"))
      const studentsList: Student[] = []
      querySnapshot.forEach((doc) => {
        studentsList.push({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate() || new Date(),
        } as Student)
      })
      setStudents(studentsList)
    } catch (error) {
      console.error("Error fetching students:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveStudent = async (data: Omit<Student, "id" | "createdAt">) => {
    try {
      if (editingStudent) {
        const docRef = doc(db, "students", editingStudent.id)
        await updateDoc(docRef, data)
        if (userData) {
          await logActivity(
            "student_update",
            `Siswa diperbarui: ${data.name}`,
            `NIS: ${data.nis}, Kelas: ${data.class}`,
            userData.id,
            userData.email,
            {
              name: { old: editingStudent.name, new: data.name },
              class: { old: editingStudent.class, new: data.class },
              contact: { old: editingStudent.contact, new: data.contact },
            },
          )
        }
      } else {
        await addDoc(collection(db, "students"), {
          ...data,
          createdAt: new Date(),
        })
        if (userData) {
          await logActivity(
            "student_create",
            `Siswa ditambahkan: ${data.name}`,
            `NIS: ${data.nis}, Kelas: ${data.class}`,
            userData.id,
            userData.email,
          )
        }
      }
      await fetchStudents()
      setShowForm(false)
      setEditingStudent(null)
    } catch (error) {
      console.error("Error saving student:", error)
    }
  }

  const handleDeleteStudent = async (id: string) => {
    if (confirm("Yakin ingin menghapus siswa ini?")) {
      try {
        const studentToDelete = students.find((s) => s.id === id)
        await deleteDoc(doc(db, "students", id))
        if (userData && studentToDelete) {
          await logActivity(
            "student_delete",
            `Siswa dihapus: ${studentToDelete.name}`,
            `NIS: ${studentToDelete.nis}`,
            userData.id,
            userData.email,
          )
        }
        await fetchStudents()
      } catch (error) {
        console.error("Error deleting student:", error)
      }
    }
  }

  const filteredStudents = students.filter(
    (student) =>
      (student.name?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false) ||
      (student.nis?.includes(searchTerm) ?? false) ||
      (student.contact?.includes(searchTerm) ?? false) ||
      searchTerm === "",
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Data Siswa</h1>
          <p className="text-white/70">Data siswa kelas X PPLG</p>
        </div>
        <button
          onClick={() => {
            setEditingStudent(null)
            setShowForm(!showForm)
          }}
          className="t3 bg-blue-500 hover:bg-blue-600 text-white px-6 py-2.5 rounded-xl font-medium transition-all duration-300 shadow-lg hover:shadow-xl"
        >
          {showForm ? "Batal" : "Tambah Siswa"}
        </button>
      </div>

      {showForm && (
        <StudentForm
          student={editingStudent}
          onSave={handleSaveStudent}
          onCancel={() => {
            setShowForm(false)
            setEditingStudent(null)
          }}
        />
      )}

      <div className="backdrop-blur-md bg-white/10 rounded-xl border border-white/20 p-6">
        <div className="mb-4">
          <input
            type="text"
            placeholder="Cari berdasarkan nama, NIS, atau kontak..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400/50 transition-all duration-300 hover:bg-white/15"
          />
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-400 mx-auto"></div>
          </div>
        ) : (
          <StudentTable
            students={filteredStudents}
            onEdit={(student) => {
              setEditingStudent(student)
              setShowForm(true)
            }}
            onDelete={handleDeleteStudent}
          />
        )}
      </div>
    </div>
  )
}
