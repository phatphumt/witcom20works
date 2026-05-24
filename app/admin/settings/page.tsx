import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { AddStudentForm, TimetableUploadForm } from '@/components/admin/SettingsForms'
import { removeStudentFromRoster } from '@/lib/actions/settings'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Trash2, CalendarRange, Users } from 'lucide-react'
import Link from 'next/link'

export default async function SettingsPage() {
  const cookieStore = await cookies()
  const isAdmin = cookieStore.get('is_admin')?.value === 'true'
  if (!isAdmin) redirect('/admin/login')

  const supabase = await createClient()
  const { data: roster } = await supabase
    .from('student_roster')
    .select('student_id, name')
    .order('student_id', { ascending: true })

  const students = (roster ?? []) as { student_id: string; name: string | null }[]

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-3">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground hover:bg-secondary px-3 h-9 rounded-lg transition-colors cursor-pointer"
          >
            <ArrowLeft className="size-4" />
            ผู้ดูแล
          </Link>
          <span className="font-semibold tracking-tight">ตั้งค่า</span>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        <section className="space-y-3">
          <header className="flex items-center gap-2">
            <CalendarRange className="size-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold tracking-tight">ตารางเรียน</h2>
          </header>
          <div className="bg-card border border-border rounded-2xl p-6">
            <TimetableUploadForm />
          </div>
        </section>

        <section className="space-y-3">
          <header className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="size-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold tracking-tight">รายชื่อนักเรียน</h2>
            </div>
            <span className="text-xs text-muted-foreground tabular-nums">
              {students.length} คน
            </span>
          </header>
          <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
            <AddStudentForm />

            {students.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">
                ยังไม่มีนักเรียนในระบบ
              </p>
            ) : (
              <ul className="divide-y divide-border border border-border rounded-xl overflow-hidden">
                {students.map((s) => (
                  <li
                    key={s.student_id}
                    className="flex items-center justify-between bg-secondary/40 px-4 py-2.5 hover:bg-secondary transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="size-8 rounded-full bg-primary/15 text-primary text-xs font-semibold inline-flex items-center justify-center">
                        {(s.name?.[0] ?? s.student_id[0]).toUpperCase()}
                      </span>
                      <div>
                        {s.name && (
                          <p className="text-sm text-foreground font-medium leading-tight">
                            {s.name}
                          </p>
                        )}
                        <p
                          className={
                            s.name
                              ? 'text-xs text-muted-foreground tabular-nums'
                              : 'text-sm text-foreground font-medium tabular-nums'
                          }
                        >
                          {s.student_id}
                        </p>
                      </div>
                    </div>
                    <form
                      action={async () => {
                        'use server'
                        await removeStudentFromRoster(s.student_id)
                      }}
                    >
                      <Button
                        type="submit"
                        variant="ghost"
                        size="sm"
                        className="text-muted-foreground hover:text-red-400 hover:bg-red-500/10 h-8 w-8 p-0 rounded-lg cursor-pointer"
                        title="ลบ"
                        aria-label={`ลบ ${s.student_id}`}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </form>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}
