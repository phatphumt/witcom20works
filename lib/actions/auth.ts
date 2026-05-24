'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function studentLogin(_prev: unknown, formData: FormData) {
  const studentId = (formData.get('student_id') as string)?.trim()
  if (!studentId) return { error: 'Please enter your student ID' }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('student_roster')
    .select('student_id')
    .eq('student_id', studentId)
    .single()

  if (error || !data) return { error: 'Student ID not found' }

  const cookieStore = await cookies()
  cookieStore.set('student_id', studentId, { httpOnly: true, path: '/', maxAge: 60 * 60 * 24 * 7 })

  redirect('/')
}

export async function adminLogin(_prev: unknown, formData: FormData) {
  const code = (formData.get('code') as string)?.trim()
  if (!code) return { error: 'Please enter the admin code' }

  if (code !== process.env.ADMIN_SECRET_CODE) return { error: 'Invalid admin code' }

  const cookieStore = await cookies()
  cookieStore.set('is_admin', 'true', { httpOnly: true, path: '/', maxAge: 60 * 60 * 24 * 7 })

  redirect('/admin')
}

export async function logout() {
  const cookieStore = await cookies()
  cookieStore.delete('student_id')
  cookieStore.delete('is_admin')
  redirect('/login')
}
