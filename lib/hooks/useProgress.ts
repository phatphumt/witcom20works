'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { StudentProgress } from '@/lib/types'

export function useProgress(studentId: string) {
  const supabase = createClient()
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: ['progress', studentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('student_progress')
        .select('*')
        .eq('student_id', studentId)
      if (error) throw error
      return data as StudentProgress[]
    },
    enabled: !!studentId,
  })

  const updateStatus = useMutation({
    mutationFn: async ({
      assignment_id,
      status,
    }: {
      assignment_id: string
      status: StudentProgress['status']
    }) => {
      const { error } = await supabase.from('student_progress').upsert(
        { assignment_id, student_id: studentId, status, updated_at: new Date().toISOString() },
        { onConflict: 'assignment_id,student_id' }
      )
      if (error) throw error
    },
    onMutate: async ({ assignment_id, status }) => {
      await queryClient.cancelQueries({ queryKey: ['progress', studentId] })
      const previous = queryClient.getQueryData<StudentProgress[]>(['progress', studentId])
      queryClient.setQueryData<StudentProgress[]>(['progress', studentId], (old = []) => {
        const exists = old.find((p) => p.assignment_id === assignment_id)
        if (exists) return old.map((p) => p.assignment_id === assignment_id ? { ...p, status } : p)
        return [...old, { assignment_id, student_id: studentId, status, updated_at: new Date().toISOString() }]
      })
      return { previous }
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(['progress', studentId], context.previous)
      }
    },
  })

  return { ...query, updateStatus }
}
