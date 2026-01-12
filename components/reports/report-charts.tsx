"use client"

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import "./report.css"


interface ReportChartsProps {
  monthlyData: Array<{
    month: string
    cashIn: number
    expenses: number
  }>
}

export default function ReportCharts({ monthlyData }: ReportChartsProps) {
  return (
    <div className="space-y-6">
      <div className="base bg-card rounded-lg border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Grafik Pemasukan vs Pengeluaran (Bulanan)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis dataKey="month" stroke="#ffffff" />
            <YAxis stroke="#ffffff" />
            <Tooltip
              contentStyle={{
                backgroundColor: "var(--color-card)",
                border: "1px solid var(--color-border)",
              }}
            />
            <Legend wrapperStyle={{ color: "#ffffff" }} />
            <Bar dataKey="cashIn" fill="#ffffff" name="Pemasukan" />
            <Bar dataKey="expenses" fill="#e5e7eb" name="Pengeluaran" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="base bg-card rounded-lg border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Tren Saldo (Bulanan)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={monthlyData.map((item) => ({ ...item, balance: item.cashIn - item.expenses }))}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis dataKey="month" stroke="#ffffff" />
            <YAxis stroke="#ffffff" />
            <Tooltip
              contentStyle={{
                backgroundColor: "var(--color-card)",
                border: "1px solid var(--color-border)",
              }}
            />
            <Legend wrapperStyle={{ color: "#ffffff" }} />
            <Line type="monotone" dataKey="balance" stroke="#ffffff" name="Saldo" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
