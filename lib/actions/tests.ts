'use server'

import { z } from 'zod'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

const TestSchema = z.object({
  subject_id: z.string().min(1, 'Subject is required'),
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  test_date: z.string().min(1, 'Test date is required'),
})

export async function addTest(_prev: unknown, formData: FormData) {
  const cookieStore = await cookies()
  const isAdmin = cookieStore.get('is_admin')?.value === 'true'
  if (!isAdmin) return { error: 'Unauthorized' }

  const raw = {
    subject_id: formData.get('subject_id'),
    title: formData.get('title'),
    description: formData.get('description'),
    test_date: formData.get('test_date'),
  }

  const parsed = TestSchema.safeParse(raw)
  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors
    const first = Object.values(errors).flat()[0]
    return { error: first ?? 'Validation failed' }
  }

  const supabase = await createClient()

  const { error } = await supabase.from('tests').insert({
    ...parsed.data,
    created_by: 'admin',
  })

  if (error) return { error: error.message }

  await supabase.from('activity_logs').insert({
    admin_id: 'admin',
    action: 'CREATE',
    details: `Created test "${parsed.data.title}" for ${parsed.data.subject_id}`,
    timestamp: new Date().toISOString(),
  })

  revalidatePath('/admin')
  revalidatePath('/')
  return { success: true }
}

export async function deleteTest(_prev: unknown, formData: FormData) {
  const cookieStore = await cookies()
  const isAdmin = cookieStore.get('is_admin')?.value === 'true'
  if (!isAdmin) return { error: 'Unauthorized' }

  const id = formData.get('id') as string
  if (!id) return { error: 'Missing test ID' }

  const supabase = await createClient()

  const { data: test } = await supabase
    .from('tests')
    .select('title, subject_id')
    .eq('id', id)
    .single()

  const { error } = await supabase.from('tests').delete().eq('id', id)
  if (error) return { error: error.message }

  await supabase.from('activity_logs').insert({
    admin_id: 'admin',
    action: 'DELETE',
    details: `Deleted test "${test?.title}" for ${test?.subject_id}`,
    timestamp: new Date().toISOString(),
  })

  revalidatePath('/admin')
  revalidatePath('/')
  return { success: true }
}
