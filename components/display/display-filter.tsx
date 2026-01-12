"use client"

import { default as CustomSelect } from "../ui/custom-select"

interface DisplayFilterProps {
  searchQuery: string
  onSearchChange: (query: string) => void
  selectedClass: string
  onClassChange: (classValue: string) => void
  classes: string[]
  selectedStatus: string
  onStatusChange: (status: string) => void
}

export default function DisplayFilter({
  searchQuery,
  onSearchChange,
  selectedClass,
  onClassChange,
  classes,
  selectedStatus,
  onStatusChange,
}: DisplayFilterProps) {
  const classOptions = classes.map((cls) => ({
    value: cls,
    label: cls,
  }))

  const statusOptions = [
    { value: "Semua Status", label: "Semua Status" },
    { value: "Lunas", label: "Lunas" },
    { value: "Tidak Lunas", label: "Tidak Lunas" },
  ]

  return (
    <div className="backdrop-blur-md bg-white/10 border border-white/20 rounded-xl p-6 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative z-50">
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Cari Nama/NIS</label>
          <input
            type="text"
            placeholder="Ketik nama atau NIS..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-white/20 border border-white/30 rounded-xl px-4 py-2 text-foreground placeholder-white/50 focus:outline-none focus:border-white/50 transition-all duration-200"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Filter Kelas</label>
          <CustomSelect
            options={classOptions}
            value={selectedClass}
            onChange={onClassChange}
            placeholder="Pilih Kelas"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Filter Status</label>
          <CustomSelect
            options={statusOptions}
            value={selectedStatus}
            onChange={onStatusChange}
            placeholder="Pilih Status"
          />
        </div>
      </div>
    </div>
  )
}
