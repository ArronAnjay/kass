"use client"

interface NavbarProps {
  onSidebarToggle: () => void
  userEmail: string
  onLogout: () => void
}

export default function Navbar({ onSidebarToggle, userEmail, onLogout }: NavbarProps) {
  return (
    <nav className="bg-card border-b border-border px-6 py-4 flex items-center justify-between">
      <button
        onClick={onSidebarToggle}
        className="text-foreground hover:bg-muted p-2 rounded-lg transition-colors"
        aria-label="Toggle sidebar"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      <div className="flex items-center gap-4">
        <div className="text-sm text-muted-foreground">{userEmail}</div>
        <button
          onClick={onLogout}
          className="bg-destructive text-destructive-foreground px-4 py-2 rounded-lg hover:bg-destructive/90 transition-colors text-sm font-medium"
        >
          Logout
        </button>
      </div>
    </nav>
  )
}
