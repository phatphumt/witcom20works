'use client'

import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useTimetable } from '@/lib/hooks/useTimetable'
import { Assignment, StudentProgress, Subject } from '@/lib/types'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { AnimatedNumber } from '@/components/ui/animated-number'
import { useReducedMotion } from '@/lib/hooks/use-reduced-motion'
import { Search, Users, ListChecks, AlertTriangle, TrendingUp } from 'lucide-react'
import { ProgressByStudent } from './ProgressByStudent'
import { ProgressByAssignment } from './ProgressByAssignment'

interface HeatmapData {
  assignments: Assignment[]
  progress: StudentProgress[]
  studentIds: string[]
  studentNames: Record<string, string | null>
}

export function useProgressData() {
  const supabase = createClient()
  return useQuery({
    queryKey: ['progress-overview'],
    queryFn: async (): Promise<HeatmapData> => {
      const [{ data: assignments }, { data: progress }, { data: roster }] =
        await Promise.all([
          supabase.from('assignments').select('*').order('due_date', { ascending: true }),
          supabase.from('student_progress').select('*'),
          supabase.from('student_roster').select('student_id, name').order('student_id'),
        ])

      const rosterRows = (roster ?? []) as { student_id: string; name: string | null }[]
      const rosterIds = rosterRows.map((r) => r.student_id)
      const progressIds = (progress ?? []).map((p) => p.student_id)
      const studentIds = [...new Set([...rosterIds, ...progressIds])].sort()
      const studentNames: Record<string, string | null> = {}
      for (const r of rosterRows) studentNames[r.student_id] = r.name

      return {
        assignments: assignments ?? [],
        progress: progress ?? [],
        studentIds,
        studentNames,
      }
    },
    refetchInterval: 30000,
  })
}

function startOfDay(d: Date) {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

export function ProgressOverview() {
  const { data, isLoading } = useProgressData()
  const { data: timetable } = useTimetable()
  const [search, setSearch] = useState('')
  const reduced = useReducedMotion()

  const subjectMap = useMemo(
    () => Object.fromEntries((timetable?.subjects ?? []).map((s) => [s.id, s])) as Record<string, Subject>,
    [timetable],
  )

  const stats = useMemo(() => {
    if (!data) return { totalStudents: 0, avgPercent: 0, overdueWork: 0, totalAssignments: 0 }
    const today = startOfDay(new Date())
    const totalStudents = data.studentIds.length
    const totalAssignments = data.assignments.length
    const denom = totalStudents * totalAssignments

    const doneCount = data.progress.filter((p) => p.status === 'done').length
    const avgPercent = denom > 0 ? Math.round((doneCount / denom) * 100) : 0

    const progressMap = new Map<string, StudentProgress['status']>()
    for (const p of data.progress) {
      progressMap.set(`${p.student_id}|${p.assignment_id}`, p.status)
    }
    let overdueWork = 0
    for (const a of data.assignments) {
      if (startOfDay(new Date(a.due_date)) >= today) continue
      for (const sid of data.studentIds) {
        const status = progressMap.get(`${sid}|${a.id}`) ?? 'todo'
        if (status !== 'done') overdueWork++
      }
    }
    return { totalStudents, avgPercent, overdueWork, totalAssignments }
  }, [data])

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-xl bg-card border border-border px-4 py-3 space-y-2">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-7 w-16" />
            </div>
          ))}
        </div>
        <Skeleton className="h-11 w-full rounded-xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      </div>
    )
  }
  if (!data) return null

  if (data.assignments.length === 0) {
    return (
      <div className="text-sm text-muted-foreground py-16 text-center border border-dashed border-border rounded-2xl">
        ยังไม่มีงานที่มอบหมาย
      </div>
    )
  }
  if (data.studentIds.length === 0) {
    return (
      <div className="text-sm text-muted-foreground py-16 text-center border border-dashed border-border rounded-2xl">
        ยังไม่มีข้อมูลนักเรียน
      </div>
    )
  }

  const tiles: Array<{
    icon: React.ReactNode
    label: string
    value: number
    suffix?: string
    tone: 'red' | 'amber' | 'primary' | 'muted'
  }> = [
    { icon: <Users className="size-4" />, label: 'นักเรียน', value: stats.totalStudents, tone: 'muted' },
    { icon: <ListChecks className="size-4" />, label: 'งานทั้งหมด', value: stats.totalAssignments, tone: 'muted' },
    { icon: <TrendingUp className="size-4" />, label: 'ความคืบหน้าเฉลี่ย', value: stats.avgPercent, suffix: '%', tone: 'primary' },
    {
      icon: <AlertTriangle className="size-4" />,
      label: 'งานเกินกำหนด',
      value: stats.overdueWork,
      tone: stats.overdueWork > 0 ? 'red' : 'muted',
    },
  ]

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {tiles.map((t, i) => (
          <motion.div
            key={t.label}
            initial={reduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04, duration: 0.3, ease: 'easeOut' }}
          >
            <SummaryTile
              icon={t.icon}
              label={t.label}
              value={t.value}
              suffix={t.suffix}
              tone={t.tone}
            />
          </motion.div>
        ))}
      </section>

      <div className="relative">
        <Search className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ค้นหานักเรียน หรือชื่องาน..."
          className="bg-secondary border-border placeholder:text-muted-foreground rounded-xl h-11 pl-10"
        />
      </div>

      <Tabs defaultValue="students">
        <TabsList>
          <TabsTrigger value="students">ตามนักเรียน</TabsTrigger>
          <TabsTrigger value="assignments">ตามงาน</TabsTrigger>
        </TabsList>
        <TabsContent value="students">
          <ProgressByStudent
            assignments={data.assignments}
            progress={data.progress}
            studentIds={data.studentIds}
            studentNames={data.studentNames}
            subjectMap={subjectMap}
            search={search}
          />
        </TabsContent>
        <TabsContent value="assignments">
          <ProgressByAssignment
            assignments={data.assignments}
            progress={data.progress}
            studentIds={data.studentIds}
            studentNames={data.studentNames}
            subjectMap={subjectMap}
            search={search}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}

function SummaryTile({
  icon,
  label,
  value,
  suffix,
  tone,
}: {
  icon: React.ReactNode
  label: string
  value: number
  suffix?: string
  tone: 'red' | 'amber' | 'primary' | 'muted'
}) {
  const toneClass =
    tone === 'red'
      ? 'text-red-400'
      : tone === 'amber'
      ? 'text-amber-300'
      : tone === 'primary'
      ? 'text-primary'
      : 'text-foreground'
  return (
    <div className="rounded-xl bg-card border border-border px-4 py-3">
      <p className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wide text-muted-foreground font-medium">
        {icon}
        {label}
      </p>
      <p className={`mt-1 text-xl font-semibold tabular-nums ${toneClass}`}>
        <AnimatedNumber value={value} suffix={suffix ?? ''} />
      </p>
    </div>
  )
}
