'use client'

import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Assignment, StudentProgress, Subject } from '@/lib/types'
import { ProgressDetailSheet } from './ProgressDetailSheet'
import { useReducedMotion } from '@/lib/hooks/use-reduced-motion'
import { AnimatedNumber } from '@/components/ui/animated-number'
import { ChevronRight, AlertTriangle } from 'lucide-react'

interface ProgressByAssignmentProps {
  assignments: Assignment[]
  progress: StudentProgress[]
  studentIds: string[]
  studentNames: Record<string, string | null>
  subjectMap: Record<string, Subject>
  search: string
}

function startOfDay(d: Date) {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

function formatDate(s: string) {
  return new Date(s).toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    calendar: 'gregory',
  })
}

export function ProgressByAssignment({
  assignments,
  progress,
  studentIds,
  studentNames,
  subjectMap,
  search,
}: ProgressByAssignmentProps) {
  const [selected, setSelected] = useState<string | null>(null)
  const reduced = useReducedMotion()

  const rows = useMemo(() => {
    const progressMap = new Map<string, StudentProgress['status']>()
    for (const p of progress) {
      progressMap.set(`${p.student_id}|${p.assignment_id}`, p.status)
    }
    const total = studentIds.length

    return assignments.map((a) => {
      let done = 0
      let inProgress = 0
      for (const sid of studentIds) {
        const status = progressMap.get(`${sid}|${a.id}`) ?? 'todo'
        if (status === 'done') done++
        else if (status === 'in_progress') inProgress++
      }
      const todo = total - done - inProgress
      const subject = subjectMap[a.subject_id]
      return { assignment: a, subject, done, inProgress, todo, total }
    })
  }, [assignments, progress, studentIds, subjectMap])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return rows
    return rows.filter(
      (r) =>
        r.assignment.title.toLowerCase().includes(q) ||
        r.assignment.subject_id.toLowerCase().includes(q) ||
        r.subject?.name.toLowerCase().includes(q),
    )
  }, [rows, search])

  const today = startOfDay(new Date())

  if (filtered.length === 0) {
    return (
      <div className="text-sm text-muted-foreground py-12 text-center">
        ไม่พบงานที่ตรงกับการค้นหา
      </div>
    )
  }

  return (
    <>
      <div className="space-y-2">
        {filtered.map(({ assignment: a, subject, done, inProgress, todo, total }, i) => {
          const dueDate = startOfDay(new Date(a.due_date))
          const overdue = dueDate < today && done < total
          const color = subject?.color ?? '#71717a'
          const percent = total > 0 ? Math.round((done / total) * 100) : 0
          const donePct = total > 0 ? (done / total) * 100 : 0
          const ipPct = total > 0 ? (inProgress / total) * 100 : 0
          return (
            <motion.button
              key={a.id}
              type="button"
              onClick={() => setSelected(a.id)}
              initial={reduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: Math.min(i, 8) * 0.04,
                duration: 0.25,
                ease: 'easeOut',
              }}
              className="group w-full text-left rounded-xl bg-card border border-border p-4 hover:border-foreground/20 hover:bg-white/[0.02] hover:shadow-md hover:shadow-primary/5 transition-all cursor-pointer flex items-center gap-4"
            >
              <span
                className="size-10 shrink-0 rounded-lg flex items-center justify-center text-xs font-bold"
                style={{ backgroundColor: `${color}22`, color }}
              >
                <AnimatedNumber value={percent} suffix="%" />
              </span>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className="text-[11px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded-md"
                    style={{ backgroundColor: `${color}22`, color }}
                  >
                    {subject?.name ?? a.subject_id}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    คาบ {a.assigned_period}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    · กำหนดส่ง {formatDate(a.due_date)}
                  </span>
                  {overdue && (
                    <span className="inline-flex items-center gap-1 text-xs text-red-400 font-medium">
                      <AlertTriangle className="size-3" />
                      เกินกำหนด
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm font-medium truncate">{a.title}</p>

                <div className="mt-2.5 flex items-center gap-3">
                  <div className="flex h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-800/60">
                    {done > 0 && (
                      <motion.span
                        className="bg-emerald-500 block h-full"
                        initial={reduced ? false : { width: 0 }}
                        animate={{ width: `${donePct}%` }}
                        transition={{
                          delay: Math.min(i, 8) * 0.04,
                          duration: reduced ? 0 : 0.55,
                          ease: 'easeOut',
                        }}
                      />
                    )}
                    {inProgress > 0 && (
                      <motion.span
                        className="bg-amber-500 block h-full"
                        initial={reduced ? false : { width: 0 }}
                        animate={{ width: `${ipPct}%` }}
                        transition={{
                          delay: Math.min(i, 8) * 0.04 + 0.1,
                          duration: reduced ? 0 : 0.55,
                          ease: 'easeOut',
                        }}
                      />
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground tabular-nums shrink-0">
                    <AnimatedNumber value={done} />/{total}
                  </span>
                </div>

                <div className="mt-2 flex items-center gap-3 text-[11px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <span className="size-1.5 rounded-full bg-emerald-500" />
                    เสร็จ {done}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="size-1.5 rounded-full bg-amber-500" />
                    กำลังทำ {inProgress}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="size-1.5 rounded-full bg-zinc-600" />
                    ยังไม่เริ่ม {todo}
                  </span>
                </div>
              </div>

              <ChevronRight className="size-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-0.5 transition-all shrink-0" />
            </motion.button>
          )
        })}
      </div>

      <ProgressDetailSheet
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={
          selected
            ? assignments.find((a) => a.id === selected)?.title ?? ''
            : ''
        }
        kind="assignment"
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
