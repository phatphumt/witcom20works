'use client'

import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Assignment, StudentProgress, Subject } from '@/lib/types'
import { useReducedMotion } from '@/lib/hooks/use-reduced-motion'
import { Check, Clock, Circle, AlertTriangle } from 'lucide-react'

interface ProgressDetailSheetProps {
  open: boolean
  onClose: () => void
  title: string
  kind: 'student' | 'assignment'
  targetId: string | null
  assignments: Assignment[]
  progress: StudentProgress[]
  studentIds: string[]
  studentNames: Record<string, string | null>
  subjectMap: Record<string, Subject>
}

const STATUS_META: Record<
  StudentProgress['status'],
  { label: string; icon: React.ComponentType<{ className?: string }>; tone: string }
> = {
  done: { label: 'เสร็จแล้ว', icon: Check, tone: 'text-emerald-400 bg-emerald-500/15' },
  in_progress: { label: 'กำลังทำ', icon: Clock, tone: 'text-amber-300 bg-amber-500/15' },
  todo: { label: 'ยังไม่เริ่ม', icon: Circle, tone: 'text-muted-foreground bg-zinc-700/40' },
}

function formatDate(s: string) {
  return new Date(s).toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    calendar: 'gregory',
  })
}

function startOfDay(d: Date) {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

export function ProgressDetailSheet({
  open,
  onClose,
  title,
  kind,
  targetId,
  assignments,
  progress,
  studentIds,
  studentNames,
  subjectMap,
}: ProgressDetailSheetProps) {
  const reduced = useReducedMotion()

  const progressMap = useMemo(() => {
    const m = new Map<string, StudentProgress>()
    for (const p of progress) m.set(`${p.student_id}|${p.assignment_id}`, p)
    return m
  }, [progress])

  const items = useMemo(() => {
    if (!targetId) return []
    if (kind === 'student') {
      return assignments.map((a) => {
        const p = progressMap.get(`${targetId}|${a.id}`)
        return {
          key: a.id,
          status: p?.status ?? ('todo' as StudentProgress['status']),
          updatedAt: p?.updated_at,
          assignment: a,
          subject: subjectMap[a.subject_id],
          studentId: targetId,
        }
      })
    }
    return studentIds.map((sid) => {
      const p = progressMap.get(`${sid}|${targetId}`)
      const a = assignments.find((x) => x.id === targetId)!
      return {
        key: sid,
        status: p?.status ?? ('todo' as StudentProgress['status']),
        updatedAt: p?.updated_at,
        assignment: a,
        subject: subjectMap[a.subject_id],
        studentId: sid,
      }
    })
  }, [kind, targetId, assignments, studentIds, progressMap, subjectMap])

  const counts = useMemo(() => {
    let done = 0
    let inProgress = 0
    for (const i of items) {
      if (i.status === 'done') done++
      else if (i.status === 'in_progress') inProgress++
    }
    return { done, inProgress, todo: items.length - done - inProgress, total: items.length }
  }, [items])

  const today = startOfDay(new Date())

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="sm:max-w-lg max-h-[85vh] grid grid-rows-[auto_auto_1fr] gap-3"
      >
        <div>
          <DialogTitle className="text-base">{title}</DialogTitle>
          <DialogDescription className="text-xs">
            {kind === 'student' ? 'งานทั้งหมดของนักเรียน' : 'สถานะของทุกคนในงานนี้'}
          </DialogDescription>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-500/15 text-emerald-400">
            <Check className="size-3" />
            {counts.done}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-amber-500/15 text-amber-300">
            <Clock className="size-3" />
            {counts.inProgress}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-zinc-700/40 text-muted-foreground">
            <Circle className="size-3" />
            {counts.todo}
          </span>
          <span className="ml-auto text-muted-foreground tabular-nums">
            {counts.done}/{counts.total}
          </span>
        </div>

        <ul
          key={targetId ?? 'empty'}
          className="overflow-y-auto -mx-1 px-1 space-y-1.5 min-h-0 list-none"
        >
          {items.length === 0 ? (
            <li className="text-sm text-muted-foreground text-center py-6">ไม่มีข้อมูล</li>
          ) : (
            items.map((item, i) => {
              const meta = STATUS_META[item.status]
              const Icon = meta.icon
              const overdue =
                item.status !== 'done' &&
                startOfDay(new Date(item.assignment.due_date)) < today
              const color = item.subject?.color ?? '#71717a'
              return (
                <motion.li
                  key={item.key}
                  initial={reduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: Math.min(i, 8) * 0.03,
                    duration: 0.22,
                    ease: 'easeOut',
                  }}
                  className="rounded-lg bg-secondary/40 border border-border/60 p-3 flex items-start gap-3"
                >
                  <span
                    className={`size-7 shrink-0 rounded-full flex items-center justify-center ${meta.tone}`}
                  >
                    <Icon className="size-3.5" />
                  </span>
                  <div className="flex-1 min-w-0">
                    {kind === 'student' ? (
                      <>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className="text-[10px] font-semibold tracking-wide uppercase px-1.5 py-0.5 rounded"
                            style={{ backgroundColor: `${color}22`, color }}
                          >
                            {item.subject?.name ?? item.assignment.subject_id}
                          </span>
                          {overdue && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] text-red-400">
                              <AlertTriangle className="size-2.5" />
                              เกินกำหนด
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-sm font-medium truncate">
                          {item.assignment.title}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          กำหนดส่ง {formatDate(item.assignment.due_date)}
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="text-sm font-medium">
                          {studentNames[item.studentId]?.trim() || item.studentId}
                        </p>
                        {studentNames[item.studentId]?.trim() && (
                          <p className="text-[11px] text-muted-foreground tabular-nums">
                            {item.studentId}
                          </p>
                        )}
                        <p className="text-[11px] text-muted-foreground">
                          {meta.label}
                          {item.updatedAt &&
                            ` · ${formatDate(item.updatedAt)}`}
                        </p>
                      </>
                    )}
                  </div>
                </motion.li>
              )
            })
          )}
        </ul>
      </DialogContent>
    </Dialog>
  )
}
