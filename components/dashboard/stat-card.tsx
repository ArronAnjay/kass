"use client"

interface StatCardProps {
  title: string
  value: string
  icon: string
  trend?: "up" | "down" | "neutral"
}

export default function StatCard({ title, value, icon, trend = "neutral" }: StatCardProps) {
  return (
    <div className="glassmorphism p-5 sm:p-6 md:p-7 hover:shadow-lg transition-all hover:bg-opacity-20 rounded-xl sm:rounded-2xl border-2 border-white/10 hover:border-white/20">
      <div className="flex items-start justify-between mb-5 sm:mb-6 gap-3 sm:gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-sm sm:text-base md:text-base text-white font-semibold truncate">{title}</p>
          <p className="text-2xl sm:text-3xl md:text-4xl font-bold glow-digit mt-3 sm:mt-4 break-words leading-tight">
            {value}
          </p>
        </div>
        <span className="text-4xl sm:text-5xl md:text-5xl flex-shrink-0">{icon}</span>
      </div>
      {trend !== "neutral" && (
        <div
          className={`text-sm sm:text-base font-semibold mt-3 sm:mt-4 px-3 py-2 rounded-lg w-fit ${
            trend === "up"
              ? "bg-green-500/20 text-green-300 border border-green-500/30"
              : "bg-orange-500/20 text-orange-300 border border-orange-500/30"
          }`}
        >
          {trend === "up" ? "↑ Meningkat" : "↓ Menurun"}
        </div>
      )}
    </div>
  )
}
