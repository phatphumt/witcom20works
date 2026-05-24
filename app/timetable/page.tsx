import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { TimetableClient } from '@/components/student/TimetableClient'

export default async function TimetablePage() {
  const cookieStore = await cookies()
  const studentId = cookieStore.get('student_id')?.value
  const isAdmin = cookieStore.get('is_admin')?.value === 'true'

  if (!studentId && !isAdmin) redirect('/login')

  return <TimetableClient studentId={studentId ?? 'admin'} isAdmin={isAdmin} />
}
