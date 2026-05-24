import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { AssignmentForm } from '@/components/admin/AssignmentForm'
import { TestForm } from '@/components/admin/TestForm'
import { TestList } from '@/components/admin/TestList'
import { ClassProgressCard } from '@/components/admin/ClassProgressCard'
import { AdminAssignmentsList } from '@/components/admin/AdminAssignmentsList'
import { logout } from '@/lib/actions/auth'
import { LogOut, ClipboardList, Settings, Plus, Users, ListChecks, Calendar, Bell } from 'lucide-react'
import Link from 'next/link'
import { SectionHeader } from '@/components/ui/section-header'
import { Greeting } from '@/components/ui/greeting'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'

export default async function AdminPage() {
  const cookieStore = await cookies()
  const isAdmin = cookieStore.get('is_admin')?.value === 'true'
  if (!isAdmin) redirect('/admin/login')

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="size-7 rounded-lg bg-primary/15 border border-primary/20 flex items-center justify-center">
              <span className="size-2 rounded-full bg-primary" />
            </span>
            <span className="font-semibold tracking-tight">wc20works</span>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-primary bg-primary/15 border border-primary/20 rounded px-1.5 py-0.5">
              ผู้ดูแล
            </span>
          </div>
          <nav className="flex items-center gap-1">
            <Link
              href="/timetable"
              className="inline-flex items-center gap-1.5 px-3 h-9 text-sm text-muted-foreground hover:text-foreground hover:bg-secondary rounded-lg transition-colors cursor-pointer"
            >
              <Calendar className="size-4" />
              <span className="hidden sm:inline">ตารางเรียน</span>
            </Link>
            <Link
              href="/admin/progress"
              className="inline-flex items-center gap-1.5 px-3 h-9 text-sm text-muted-foreground hover:text-foreground hover:bg-secondary rounded-lg transition-colors cursor-pointer"
            >
              <Users className="size-4" />
              <span className="hidden sm:inline">ความคืบหน้า</span>
            </Link>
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

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-8">
        <Greeting name="ฝ่ายการเรียน" role="admin" />
        <section className="flex-1 space-y-3 min-w-0">
          <SectionHeader icon={<Users className="size-4" />} title="ภาพรวมชั้นเรียน" />
          <ClassProgressCard />
        </section>

        <section className="space-y-3">
          <SectionHeader icon={<ClipboardList className="size-4" />} title="จัดการงานและการสอบ" />
          <Tabs defaultValue="assignments">
            <TabsList>
              <TabsTrigger value="assignments">งาน</TabsTrigger>
              <TabsTrigger value="tests">การสอบ</TabsTrigger>
            </TabsList>
            <TabsContent value="assignments">
              <div className="flex flex-col xl:flex-row gap-6 mt-4">
                <div className="xl:w-[420px] shrink-0 bg-card border border-border rounded-2xl p-6">
                  <AssignmentForm />
                </div>
                <div className="flex-1 bg-card border border-border rounded-2xl p-6">
                  <AdminAssignmentsList />
                </div>
              </div>
            </TabsContent>
            <TabsContent value="tests">
              <div className="flex flex-col xl:flex-row gap-6 mt-4">
                <div className="xl:w-[420px] shrink-0 bg-card border border-border rounded-2xl p-6">
                  <TestForm />
                </div>
                <div className="flex-1 bg-card border border-border rounded-2xl p-6">
                  <TestList />
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </section>


      </main>
    </div>
  )
}
