import { DashboardLayout } from "@/components/layout/dashboard-layout"
import LoginHistoryContent from "@/components/login-history/login-history-content"

export const metadata = {
  title: "Riwayat Login - Kas Kelas",
  description: "Lihat riwayat login pengguna aplikasi Kas Kelas",
}

export default function LoginHistoryPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Riwayat Login</h1>
          <p className="text-muted-foreground"></p>
        </div>
        <LoginHistoryContent />
      </div>
    </DashboardLayout>
  )
}
