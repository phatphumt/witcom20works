import { useQuery } from '@tanstack/react-query'
import { Timetable } from '@/lib/types'

async function fetchTimetable(): Promise<Timetable> {
  const res = await fetch('/timetable.json')
  if (!res.ok) throw new Error('Failed to load timetable')
  return res.json()
}

export function useTimetable() {
  return useQuery({
    queryKey: ['timetable'],
    queryFn: fetchTimetable,
    staleTime: Infinity,
  })
}

export function getSubjectForPeriod(
  timetable: Timetable,
  day: string,
  period: number
): string | null {
  const daySchedule = timetable.schedule[day.toLowerCase()]
  if (!daySchedule) return null
  return daySchedule.find((s) => s.period === period)?.subject_id ?? null
}
