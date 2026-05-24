import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { AuditLog } from '@/lib/types'
import { LogsTable } from '@/components/admin/LogsTable'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default async function LogsPage() {
  const cookieStore = await cookies()
  const isAdmin = cookieStore.get('is_admin')?.value === 'true'
  if (!isAdmin) redirect('/admin/login')

  const supabase = await createClient()
  const { data: logs } = await supabase
    .from('activity_logs')
    .select('*')
    .order('timestamp', { ascending: false })
    .limit(100)

  const entries = (logs ?? []) as AuditLog[]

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
          <span className="font-semibold tracking-tight">บันทึกการดำเนินการ</span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {entries.length === 0 ? (
          <p className="text-sm text-muted-foreground py-16 text-center border border-dashed border-border rounded-2xl">
            ยังไม่มีบันทึกกิจกรรม
          </p>
        ) : (
          <LogsTable entries={entries} />
        )}
      </main>
    </div>
  )
}
