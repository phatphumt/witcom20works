'use server'

import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { writeFile } from 'fs/promises'
import { join } from 'path'
import { createClient } from '@/lib/supabase/server'

export async function uploadTimetable(_prev: unknown, formData: FormData) {
  const cookieStore = await cookies()
  const isAdmin = cookieStore.get('is_admin')?.value === 'true'
  if (!isAdmin) return { error: 'Unauthorized' }

  const file = formData.get('timetable') as File
  if (!file || file.size === 0) return { error: 'ไม่ได้เลือกไฟล์' }

  let text: string
  try {
    text = await file.text()
    JSON.parse(text)
  } catch {
    return { error: 'ไฟล์ JSON ไม่ถูกต้อง' }
  }

  try {
    const dest = join(process.cwd(), 'public', 'timetable.json')
    await writeFile(dest, text, 'utf-8')
  } catch {
    return { error: 'บันทึกไฟล์ไม่สำเร็จ' }
  }

  revalidatePath('/')
  revalidatePath('/admin')
  return { success: true }
}

export async function addStudentToRoster(_prev: unknown, formData: FormData) {
  const cookieStore = await cookies()
  const isAdmin = cookieStore.get('is_admin')?.value === 'true'
  if (!isAdmin) return { error: 'Unauthorized' }

  const studentId = (formData.get('student_id') as string)?.trim()
  const name = (formData.get('name') as string)?.trim()
  if (!studentId) return { error: 'Student ID is required' }

  const supabase = await createClient()
  const { error } = await supabase
    .from('student_roster')
    .insert({ student_id: studentId, name: name || null })

  if (error) {
    if (error.code === '23505') return { error: 'Student ID already exists' }
    return { error: error.message }
  }

  revalidatePath('/admin/settings')
  return { success: true }
}

export async function removeStudentFromRoster(studentId: string) {
  const cookieStore = await cookies()
  const isAdmin = cookieStore.get('is_admin')?.value === 'true'
  if (!isAdmin) return { error: 'Unauthorized' }

  const supabase = await createClient()
  const { error } = await supabase
    .from('student_roster')
    .delete()
    .eq('student_id', studentId)

  if (error) return { error: error.message }

  revalidatePath('/admin/settings')
  return { success: true }
}
