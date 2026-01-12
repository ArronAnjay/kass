"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import"./sidebar.css"
import { getDefaultClassNames } from "react-day-picker"

interface SidebarProps {
  isOpen: boolean
  onToggle: () => void
}

export default function Sidebar({ isOpen }: SidebarProps) {
  const pathname = usePathname()

  const menuItems  = [
    { label: "Dashboard", href: "/dashboard", icon: "📊",  },
    { label: "Data Siswa", href: "/dashboard/students", icon: "👥" },
    { label: "Kas Masuk", href: "/dashboard/cash", icon: "💰" },
    { label: "Pembayaran", href: "/dashboard/payments", icon: "💳" },
    { label: "Pengeluaran", href: "/dashboard/expenses", icon: "📤" },
    { label: "Laporan", href: "/dashboard/reports", icon: "📄" },
    { label: "Riwayat", href: "/dashboard/history", icon: "📋" },
    { label: "Riwayat Login", href: "/dashboard/login-history", icon: "🔐" },
    { label: "Anak Rajin", href: "/dashboard/display", icon: "👤" }, // Added Display menu item
  ]

  return (
    <aside
      className={`${ 
        isOpen ? "w-48 md:w-64" : "w-16 md:w-20"
      } bg-sidebar text-sidebar-foreground border-r border-sidebar-border transition-all duration-300 overflow-y-auto flex flex-col fixed md:static h-screen md:h-auto z-50 md:z-0`}
    >
      <div className="p-4 md:p-6 border-b border-sidebar-border">
        <h1 className={`font-bold text-sm md:text-lg text-primary ${!isOpen && "text-center"}`}>
          {isOpen ? "Kas XPPLG" : "KX"}
        </h1>
      </div>

      <nav className="flex-1 p-2 md:p-4 space-y-1 md:space-y-2">
        {menuItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={` flex items-center gap-2 md:gap-4 px-3 md:px-4 py-2 md:py-3 rounded-lg transition-colors text-xs md:text-sm ${
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "hover:bg-sidebar-accent text-sidebar-foreground"
              } ${!isOpen && "justify-center"}`}
              title={item.label}
            >
              <span className="text-lg md:text-xl">{item.icon}</span>
              {isOpen && <span className=" font-medium">{item.label}</span>}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
