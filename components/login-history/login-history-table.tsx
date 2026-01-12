"use client"

interface LoginRecord {
  id: string
  userId: string
  email: string
  loginTime?: any
  timestamp: string
}

interface LoginHistoryTableProps {
  records: LoginRecord[]
}

export default function LoginHistoryTable({ records }: LoginHistoryTableProps) {
  const formatDate = (timestamp: string) => {
    try {
      const date = new Date(timestamp)
      if (isNaN(date.getTime())) return "-"
      return date.toLocaleString("id-ID", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
    } catch {
      return "-"
    }
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-600">
            <th className="px-4 py-3 text-left font-semibold text-slate-300">No</th>
            <th className="px-4 py-3 text-left font-semibold text-slate-300">Email</th>
            <th className="px-4 py-3 text-left font-semibold text-slate-300">Waktu Login</th>
            <th className="px-4 py-3 text-left font-semibold text-slate-300">Status</th>
          </tr>
        </thead>
        <tbody>
          {records.map((record, index) => (
            <tr key={record.id} className="border-b border-slate-700 hover:bg-slate-700/50 transition-colors">
              <td className="px-4 py-3 text-slate-300">{index + 1}</td>
              <td className="px-4 py-3 text-slate-300">{record.email || "-"}</td>
              <td className="px-4 py-3 text-slate-300">{formatDate(record.timestamp || "")}</td>
              <td className="px-4 py-3">
                <span className="inline-block bg-green-500/20 text-green-400 px-3 py-1 rounded text-xs font-medium">
                  Berhasil
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
