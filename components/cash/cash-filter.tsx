"use client"

import { CustomSelect } from "@/components/ui/custom-select"

interface CashFilterProps {
  filterMonth: string
  filterYear: number
  filterStatus: "all" | "lunas" | "tidak-lunas"
  onMonthChange: (month: string) => void
  onYearChange: (year: number) => void
  onStatusChange: (status: "all" | "lunas" | "tidak-lunas") => void
}

export default function CashFilter({
  filterMonth,
  filterYear,
  filterStatus,
  onMonthChange,
  onYearChange,
  onStatusChange,
}: CashFilterProps) {
  const months = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ]

  const years = Array.from({ length: 3 }, (_, i) => new Date().getFullYear() + i)

  return (
    <div className="backdrop-blur-md bg-white/10 rounded-xl border border-white/20 p-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <CustomSelect
          label="Bulan"
          value={filterMonth}
          onChange={onMonthChange}
          placeholder="Semua Bulan"
          options={[{ value: "", label: "Semua Bulan" }, ...months.map((month) => ({ value: month, label: month }))]}
        />
        <CustomSelect
          label="Tahun"
          value={String(filterYear)}
          onChange={(year) => onYearChange(Number(year))}
          options={years.map((year) => ({ value: String(year), label: String(year) }))}
        />
        <CustomSelect
          label="Status"
          value={filterStatus}
          onChange={onStatusChange}
          options={[
            { value: "all", label: "Semua Status" },
            { value: "lunas", label: "Lunas" },
            { value: "tidak-lunas", label: "Tidak Lunas" },
          ]}
        />
        <div>
          <label className="block text-sm font-semibold text-white mb-3">&nbsp;</label>
          <button
            onClick={() => {
              onMonthChange("")
              onYearChange(new Date().getFullYear())
              onStatusChange("all")
            }}
            className="w-full bg-white/20 hover:bg-white/30 text-white px-4 py-2.5 rounded-xl font-medium text-sm transition-all duration-300 border border-white/20 hover:border-white/30"
          >
            Reset Filter
          </button>
        </div>
      </div>
    </div>
  )
}
