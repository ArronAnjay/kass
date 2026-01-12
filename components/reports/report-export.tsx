"use client"

interface ReportExportProps {
  data: {
    totalCashIn: number
    totalExpenses: number
    balance: number
    studentCount: number
  }
  year: number
}

export default function ReportExport({ data, year }: ReportExportProps) {
  const handleExportPDF = () => {
    const content = `
Laporan Keuangan Kelas Tahun ${year}
=====================================

Total Kas Masuk: Rp${data.totalCashIn.toLocaleString("id-ID")}
Total Pengeluaran: Rp${data.totalExpenses.toLocaleString("id-ID")}
Saldo: Rp${data.balance.toLocaleString("id-ID")}
Total Siswa: ${data.studentCount}
    `.trim()

    const element = document.createElement("a")
    element.setAttribute("href", "data:text/plain;charset=utf-8," + encodeURIComponent(content))
    element.setAttribute("download", `Laporan-Keuangan-${year}.txt`)
    element.style.display = "none"
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  return (
    <button
      onClick={handleExportPDF}
      className="bg-primary text-primary-foreground px-6 py-2 rounded-lg hover:bg-primary/90 transition-colors font-medium"
    >
      Ekspor Laporan
    </button>
  )
}
