"use client"

import type { Student } from "./students-content"
import "./student.css"

interface StudentTableProps {
  students: Student[]
  onEdit: (student: Student) => void
  onDelete: (id: string) => void
}

export default function StudentTable({ students, onEdit, onDelete }: StudentTableProps) {
  if (students.length === 0) {
    return <div className="text-center py-8 text-muted-foreground">Tidak ada data siswa</div>
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs md:text-sm">
        <thead>
          <tr className="border-b border-border">
            <th className="px-2 md:px-4 py-2 md:py-3 text-left font-semibold text-foreground">NIS</th>
            <th className="px-2 md:px-4 py-2 md:py-3 text-left font-semibold text-foreground">Nama</th>
            <th className="hidden md:table-cell px-2 md:px-4 py-2 md:py-3 text-left font-semibold text-foreground">
              Kelas
            </th>
            <th className="hidden lg:table-cell px-2 md:px-4 py-2 md:py-3 text-left font-semibold text-foreground">
              Kontak
            </th>
            <th className="px-2 md:px-4 py-2 md:py-3 text-left font-semibold text-foreground">Status</th>
            <th className="hidden lg:table-cell px-2 md:px-4 py-2 md:py-3 text-left font-semibold text-foreground">
              Dibuat Oleh
            </th>
            <th className="px-2 md:px-4 py-2 md:py-3 text-left font-semibold text-foreground">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => (
            <tr key={student.id} className="border-b border-border hover:bg-muted/50 transition-colors">
              <td className="px-2 md:px-4 py-2 md:py-3 text-foreground">{student.nis}</td>
              <td className="px-2 md:px-4 py-2 md:py-3 text-foreground">{student.name}</td>
              <td className="hidden md:table-cell px-2 md:px-4 py-2 md:py-3 text-foreground">{student.class}</td>
              <td className="hidden lg:table-cell px-2 md:px-4 py-2 md:py-3 text-foreground">{student.contact}</td>
              <td className="px-2 md:px-4 py-2 md:py-3">
                <span
                  className={`px-2 md:px-3 py-1 rounded-full text-xs font-medium inline-block ${
                    student.active
                      ? "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400"
                      : "bg-gray-100 dark:bg-gray-900/30 text-gray-800 dark:text-gray-400"
                  }`}
                >
                  {student.active ? "Aktif" : "Tidak Aktif"}
                </span>
              </td>
              <td className="hidden lg:table-cell px-2 md:px-4 py-2 md:py-3 text-foreground text-xs">
                {student.createdBy || "-"}
              </td>
              <td className="px-2 md:px-4 py-2 md:py-3">
                <div className="flex gap-1 md:gap-2 flex-wrap">
                  <button
                    onClick={() => onEdit(student)}
                    className="edit"
                  >
                    
                    Edit
                    
                  </button>
                  <button
                    onClick={() => onDelete(student.id)}
                    className="hapus"
                  >
                    Hapus
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
