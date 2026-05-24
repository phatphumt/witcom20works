'use client'

import Link from 'next/link'
import { useProgressData } from './ProgressOverview'
import { useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { ArrowRight, AlertTriangle, TrendingUp } from 'lucide-react'
import { StudentProgress } from '@/lib/types'
import { AnimatedNumber } from '@/components/ui/animated-number'
import { Skeleton } from '@/components/ui/skeleton'
import { useReducedMotion } from '@/lib/hooks/use-reduced-motion'

function startOfDay(d: Date) {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

const MILESTONES = [50, 75, 100] as const

function fireMilestone() {
  confetti({
    particleCount: 90,
    spread: 70,
    origin: { y: 0.4 },
    colors: ['#a78bfa', '#22c55e', '#fbbf24', '#ffffff'],
  })
}

export function ClassProgressCard() {
  const { data, isLoading } = useProgressData()
  const reduced = useReducedMotion()

  const stats = useMemo(() => {
    if (!data) return null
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
    return { totalStudents, totalAssignments, avgPercent, overdueWork }
  }, [data])

  useEffect(() => {
    if (!stats || typeof window === 'undefined') return
    for (const m of MILESTONES) {
      if (stats.avgPercent < m) continue
      const key = `cls-milestone-${m}`
      if (sessionStorage.getItem(key)) continue
      sessionStorage.setItem(key, '1')
      fireMilestone()
    }
  }, [stats])

  return (
    <Link
      href="/admin/progress"
      className="group block rounded-2xl bg-card border border-border p-5 hover:border-foreground/20 hover:bg-white/[0.02] hover:shadow-lg hover:shadow-primary/10 transition-all cursor-pointer"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="size-7 rounded-lg bg-primary/15 border border-primary/20 flex items-center justify-center">
            <TrendingUp className="size-3.5 text-primary" />
          </span>
          <h3 className="text-sm font-semibold tracking-tight">
            ความคืบหน้าของชั้นเรียน
          </h3>
        </div>
        <ArrowRight className="size-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-0.5 transition-all" />
      </div>

      {isLoading || !stats ? (
        <div className="mt-5 grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Skeleton className="h-3 w-12" />
            <Skeleton className="h-9 w-20" />
            <Skeleton className="h-1.5 w-full" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-9 w-12" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground font-medium">
              เฉลี่ย
            </p>
            <p className="mt-1 text-3xl font-semibold tabular-nums text-primary inline-flex items-center gap-2">
              <span className="relative inline-flex items-center justify-center size-10 rounded-full">
                <span className="halo-ring" aria-hidden />
                <span className="relative size-2 rounded-full bg-primary" />
              </span>
              <AnimatedNumber value={stats.avgPercent} suffix="%" />
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800/60">
              <motion.span
                className="block h-full bg-primary"
                initial={{ width: 0 }}
                animate={{ width: `${stats.avgPercent}%` }}
                transition={{ duration: reduced ? 0 : 0.9, ease: 'easeOut' }}
              />
            </div>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground font-medium">
              เกินกำหนด
            </p>
            <p
              className={`mt-1 text-3xl font-semibold tabular-nums inline-flex items-center gap-1.5 ${
                stats.overdueWork > 0 ? 'text-red-400' : 'text-foreground'
              }`}
            >
              {stats.overdueWork > 0 && <AlertTriangle className="size-5" />}
              <AnimatedNumber value={stats.overdueWork} />
            </p>
            <p className="mt-2 text-[11px] text-muted-foreground tabular-nums">
              {stats.totalStudents} คน · {stats.totalAssignments} งาน
            </p>
          </div>
        </div>
      )}

      <p className="mt-5 text-xs text-muted-foreground inline-flex items-center gap-1">
        ดูรายละเอียด
        <ArrowRight className="size-3" />
      </p>
    </Link>
  )
}
