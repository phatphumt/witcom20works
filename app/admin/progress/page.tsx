import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { logout } from '@/lib/actions/auth'
import { LogOut, ClipboardList, Settings, ChevronLeft, Users } from 'lucide-react'
import Link from 'next/link'
import { ProgressOverview } from '@/components/admin/ProgressOverview'

export default async function AdminProgressPage() {
  const cookieStore = await cookies()
  const isAdmin = cookieStore.get('is_admin')?.value === 'true'
  if (!isAdmin) redirect('/admin/login')

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              <ChevronLeft className="size-4" />
              <span className="hidden sm:inline">กลับ</span>
            </Link>
            <span className="h-5 w-px bg-border" />
            <div className="flex items-center gap-2">
              <Users className="size-4 text-primary" />
              <span className="font-semibold tracking-tight">ความคืบหน้า</span>
            </div>
          </div>
          <nav className="flex items-center gap-1">
            <Link
              href="/admin/logs"
              className="inline-flex items-center gap-1.5 px-3 h-9 text-sm text-muted-foreground hover:text-foreground hover:bg-secondary rounded-lg transition-colors cursor-pointer"
            >
              <ClipboardList className="size-4" />
              <span className="hidden sm:inline">บันทึก</span>
            </Link>
            <Link
              href="/admin/settings"
              className="inline-flex items-center gap-1.5 px-3 h-9 text-sm text-muted-foreground hover:text-foreground hover:bg-secondary rounded-lg transition-colors cursor-pointer"
            >
              <Settings className="size-4" />
              <span className="hidden sm:inline">ตั้งค่า</span>
            </Link>
            <form action={logout}>
              <button
                type="submit"
                className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
                title="ออกจากระบบ"
                aria-label="ออกจากระบบ"
              >
                <LogOut className="size-4" />
              </button>
            </form>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        <ProgressOverview />
      </main>
    </div>
  )
}
