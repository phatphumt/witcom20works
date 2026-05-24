'use server'

import { z } from 'zod'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

const AssignmentSchema = z.object({
  subject_id: z.string().min(1, 'Subject is required'),
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  assigned_date: z.string().min(1, 'Assigned date is required'),
  assigned_period: z.coerce.number().min(1).max(10),
  due_date: z.string().min(1, 'Due date is required'),
}).refine((d) => new Date(d.due_date) >= new Date(d.assigned_date), {
  message: 'Due date cannot be before assigned date',
  path: ['due_date'],
})

export async function addAssignment(_prev: unknown, formData: FormData) {
  const cookieStore = await cookies()
  const isAdmin = cookieStore.get('is_admin')?.value === 'true'
  if (!isAdmin) return { error: 'Unauthorized' }

  const raw = {
    subject_id: formData.get('subject_id'),
    title: formData.get('title'),
    description: formData.get('description'),
    assigned_date: formData.get('assigned_date'),
    assigned_period: formData.get('assigned_period'),
    due_date: formData.get('due_date'),
  }
  
  console.log(raw)

  const parsed = AssignmentSchema.safeParse(raw)
  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors
    const first = Object.values(errors).flat()[0]
    return { error: first ?? 'Validation failed' }
  }

  const supabase = await createClient()

  const { error } = await supabase.from('assignments').insert({
    ...parsed.data,
    created_by: 'admin',
  })

  if (error) return { error: error.message }

  await supabase.from('activity_logs').insert({
    admin_id: 'admin',
    action: 'CREATE',
    details: `Created assignment "${parsed.data.title}" for ${parsed.data.subject_id}`,
    timestamp: new Date().toISOString(),
  })

  revalidatePath('/admin')
  revalidatePath('/')
  return { success: true }
}

export async function updateAssignment(_prev: unknown, formData: FormData) {
  const cookieStore = await cookies()
  const isAdmin = cookieStore.get('is_admin')?.value === 'true'
  if (!isAdmin) return { error: 'Unauthorized' }

  const id = formData.get('id') as string
  if (!id) return { error: 'Missing assignment ID' }

  const raw = {
    subject_id: formData.get('subject_id'),
    title: formData.get('title'),
    description: formData.get('description'),
    assigned_date: formData.get('assigned_date'),
    assigned_period: formData.get('assigned_period'),
    due_date: formData.get('due_date'),
  }

  const parsed = AssignmentSchema.safeParse(raw)
  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors
    const first = Object.values(errors).flat()[0]
    return { error: first ?? 'Validation failed' }
  }

  const supabase = await createClient()

  const { data: previous } = await supabase
    .from('assignments')
    .select('title')
    .eq('id', id)
    .single()

  const { error } = await supabase
    .from('assignments')
    .update(parsed.data)
    .eq('id', id)

  if (error) return { error: error.message }

  const titleChanged = previous?.title && previous.title !== parsed.data.title
  const details = titleChanged
    ? `Updated assignment "${previous!.title}" → "${parsed.data.title}" (${parsed.data.subject_id})`
    : `Updated assignment "${parsed.data.title}" (${parsed.data.subject_id})`

  await supabase.from('activity_logs').insert({
    admin_id: 'admin',
    action: 'UPDATE',
    details,
    timestamp: new Date().toISOString(),
  })

  revalidatePath('/admin')
  revalidatePath('/')
  return { success: true }
}

export async function deleteAssignment(_prev: unknown, formData: FormData) {
  const cookieStore = await cookies()
  const isAdmin = cookieStore.get('is_admin')?.value === 'true'
  if (!isAdmin) return { error: 'Unauthorized' }

  const id = formData.get('id') as string
  if (!id) return { error: 'Missing assignment ID' }

  const supabase = await createClient()

  const { data: assignment } = await supabase
    .from('assignments')
    .select('title, subject_id')
    .eq('id', id)
    .single()

  const { error } = await supabase.from('assignments').delete().eq('id', id)
  if (error) return { error: error.message }

  await supabase.from('activity_logs').insert({
    admin_id: 'admin',
    action: 'DELETE',
    details: `Deleted assignment "${assignment?.title}" for ${assignment?.subject_id}`,
    timestamp: new Date().toISOString(),
  })

  revalidatePath('/admin')
  revalidatePath('/')
  return { success: true }
}
