'use client'

import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Assignment, StudentProgress, Subject } from '@/lib/types'
import { ProgressDetailSheet } from './ProgressDetailSheet'
import { AnimatedNumber } from '@/components/ui/animated-number'
import { useReducedMotion } from '@/lib/hooks/use-reduced-motion'
import { ChevronRight, Check, Clock, Circle } from 'lucide-react'

interface ProgressByStudentProps {
  assignments: Assignment[]
  progress: StudentProgress[]
  studentIds: string[]
  studentNames: Record<string, string | null>
  subjectMap: Record<string, Subject>
  search: string
}

interface StudentRow {
  id: string
  name: string | null
  done: number
  inProgress: number
  todo: number
  total: number
  percent: number
  lastUpdate: string | null
}

export function ProgressByStudent({
  assignments,
  progress,
  studentIds,
  studentNames,
  subjectMap,
  search,
}: ProgressByStudentProps) {
  const [selected, setSelected] = useState<string | null>(null)
  const reduced = useReducedMotion()

  const rows = useMemo<StudentRow[]>(() => {
    const progressMap = new Map<string, StudentProgress>()
    for (const p of progress) {
      progressMap.set(`${p.student_id}|${p.assignment_id}`, p)
    }
    const total = assignments.length

    return studentIds.map((id) => {
      let done = 0
      let inProgress = 0
      let lastUpdate: string | null = null
      for (const a of assignments) {
        const p = progressMap.get(`${id}|${a.id}`)
        const status = p?.status ?? 'todo'
        if (status === 'done') done++
        else if (status === 'in_progress') inProgress++
        if (p?.updated_at && (!lastUpdate || p.updated_at > lastUpdate)) {
          lastUpdate = p.updated_at
        }
      }
      const todo = total - done - inProgress
      const percent = total > 0 ? Math.round((done / total) * 100) : 0
      return { id, name: studentNames[id] ?? null, done, inProgress, todo, total, percent, lastUpdate }
    })
  }, [assignments, progress, studentIds, studentNames])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return rows
    return rows.filter(
      (r) => r.id.toLowerCase().includes(q) || (r.name ?? '').toLowerCase().includes(q),
    )
  }, [rows, search])

  const sorted = useMemo(
    () => [...filtered].sort((a, b) => b.percent - a.percent || a.id.localeCompare(b.id)),
    [filtered],
  )

  if (sorted.length === 0) {
    return (
      <div className="text-sm text-muted-foreground py-12 text-center">
        ไม่พบนักเรียนที่ตรงกับการค้นหา
      </div>
    )
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {sorted.map((row, i) => (
          <motion.div
            key={row.id}
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: Math.min(i, 8) * 0.04,
              duration: 0.25,
              ease: 'easeOut',
            }}
          >
            <StudentCard row={row} onClick={() => setSelected(row.id)} />
          </motion.div>
        ))}
      </div>
      <ProgressDetailSheet
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={
          selected
            ? rows.find((r) => r.id === selected)?.name?.trim() || `นักเรียน ${selected}`
            : ''
        }
        kind="student"
        targetId={selected}
        assignments={assignments}
        progress={progress}
        studentIds={studentIds}
        studentNames={studentNames}
        subjectMap={subjectMap}
      />
    </>
  )
}

function StudentCard({ row, onClick }: { row: StudentRow; onClick: () => void }) {
  const ringColor =
    row.percent >= 80
      ? 'rgb(16 185 129)'
      : row.percent >= 50
      ? 'rgb(245 158 11)'
      : 'rgb(244 63 94)'

  return (
    <button
      type="button"
      onClick={onClick}
      className="group w-full text-left rounded-2xl bg-card border border-border p-4 hover:border-foreground/20 hover:bg-white/[0.02] hover:shadow-md hover:shadow-primary/10 transition-all cursor-pointer"
    >
      <div className="flex items-center gap-3">
        <ProgressRing value={row.percent} color={ringColor} />
        <div className="flex-1 min-w-0">
          {row.name ? (
            <>
              <p className="text-sm font-semibold truncate">{row.name}</p>
              <p className="text-xs text-muted-foreground tabular-nums">
                {row.id} · {row.done}/{row.total} เสร็จ
              </p>
            </>
          ) : (
            <>
              <p className="text-sm font-semibold tabular-nums">{row.id}</p>
              <p className="text-xs text-muted-foreground tabular-nums">
                {row.done}/{row.total} เสร็จ
              </p>
            </>
          )}
        </div>
        <ChevronRight className="size-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-0.5 transition-all" />
      </div>

      <div className="mt-3 flex h-1.5 w-full overflow-hidden rounded-full bg-zinc-800/60">
        {row.done > 0 && (
          <span
            className="bg-emerald-500"
            style={{ width: `${(row.done / row.total) * 100}%` }}
          />
        )}
        {row.inProgress > 0 && (
          <span
            className="bg-amber-500"
            style={{ width: `${(row.inProgress / row.total) * 100}%` }}
          />
        )}
      </div>

      <div className="mt-3 flex items-center gap-3 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <Check className="size-3 text-emerald-400" />
          <span className="tabular-nums">{row.done}</span>
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock className="size-3 text-amber-400" />
          <span className="tabular-nums">{row.inProgress}</span>
        </span>
        <span className="inline-flex items-center gap-1">
          <Circle className="size-3 text-zinc-500" />
          <span className="tabular-nums">{row.todo}</span>
        </span>
        {row.lastUpdate && (
          <span className="ml-auto">
            {new Date(row.lastUpdate).toLocaleDateString('th-TH', {
              day: 'numeric',
              month: 'short',
              calendar: 'gregory',
            })}
          </span>
        )}
      </div>
    </button>
  )
}

function ProgressRing({ value, color }: { value: number; color: string }) {
  const reduced = useReducedMotion()
  const radius = 18
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (value / 100) * circumference

  return (
    <div className="relative size-12 shrink-0">
      <svg className="size-12 -rotate-90" viewBox="0 0 44 44">
        <circle
          cx="22"
          cy="22"
          r={radius}
          fill="none"
          stroke="rgb(63 63 70 / 0.5)"
          strokeWidth="4"
        />
        <motion.circle
          cx="22"
          cy="22"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={reduced ? false : { strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: reduced ? 0 : 0.9, ease: 'easeOut' }}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[11px] font-semibold tabular-nums">
        <AnimatedNumber value={value} suffix="%" />
      </span>
    </div>
  )
}
