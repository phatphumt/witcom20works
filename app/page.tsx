import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { DashboardClient } from '@/components/student/DashboardClient'

export default async function DashboardPage() {
  const cookieStore = await cookies()
  const studentId = cookieStore.get('student_id')?.value
  if (!studentId) redirect('/login')

  const supabase = await createClient()
  const { data } = await supabase
    .from('student_roster')
    .select('name')
    .eq('student_id', studentId)
    .single()

  const studentName = (data?.name as string | null) ?? null

  return <DashboardClient studentId={studentId} studentName={studentName} />
}
