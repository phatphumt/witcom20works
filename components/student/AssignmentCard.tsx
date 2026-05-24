'use client'

import { motion, useMotionValue, useTransform, animate, AnimatePresence } from 'framer-motion'
import { useRef, useState } from 'react'
import { Check, ChevronDown, Clock } from 'lucide-react'
import { Assignment, StudentProgress, Subject } from '@/lib/types'
import { useReducedMotion } from '@/lib/hooks/use-reduced-motion'

interface AssignmentCardProps {
  assignment: Assignment
  progress: StudentProgress | undefined
  subject: Subject | undefined
  onStatusChange: (assignmentId: string, status: StudentProgress['status']) => void
  onDone: () => void
  highlightToggle?: boolean
}

const STATUS_CYCLE: Record<StudentProgress['status'], StudentProgress['status']> = {
  todo: 'in_progress',
  in_progress: 'done',
  done: 'todo',
}

const STATUS_LABELS: Record<StudentProgress['status'], string> = {
  todo: 'ยังไม่เริ่ม',
  in_progress: 'กำลังทำ',
  done: 'เสร็จแล้ว',
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('th-TH', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    calendar: 'gregory',
  })
}

function formatShortDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    calendar: 'gregory',
  })
}

function daysUntil(dueDate: string) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const due = new Date(dueDate)
  due.setHours(0, 0, 0, 0)
  return Math.round((due.getTime() - today.getTime()) / 86_400_000)
}

function isOverdue(dueDate: string) {
  return daysUntil(dueDate) < 0
}

function StatusToggle({
  status,
  color,
  onCycle,
}: {
  status: StudentProgress['status']
  color: string
  onCycle: () => void
}) {
  const reduced = useReducedMotion()
  const base =
    'shrink-0 size-7 rounded-full border-2 flex items-center justify-center cursor-pointer transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:ring-primary'

  if (status === 'done') {
    return (
      <motion.button
        type="button"
        onClick={onCycle}
        aria-label="เปลี่ยนสถานะ"
        whileTap={reduced ? undefined : { scale: 0.9 }}
        className={`${base} bg-emerald-500 border-emerald-500 text-zinc-950 hover:brightness-110`}
      >
        <AnimatePresence mode="wait">
          <motion.span
            key="done"
            initial={reduced ? false : { scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={reduced ? undefined : { scale: 0, rotate: 90 }}
            transition={{ type: 'spring', stiffness: 380, damping: 18 }}
          >
            <Check className="size-4" strokeWidth={3} />
          </motion.span>
        </AnimatePresence>
      </motion.button>
    )
  }

  if (status === 'in_progress') {
    return (
      <motion.button
        type="button"
        onClick={onCycle}
        aria-label="เปลี่ยนสถานะ"
        whileTap={reduced ? undefined : { scale: 0.9 }}
        className={`${base} bg-amber-500/15 hover:bg-amber-500/25`}
        style={{ borderColor: 'rgb(245 158 11 / 0.8)' }}
      >
        <motion.span
          initial={reduced ? false : { scale: 0 }}
          animate={{ scale: [0, 1.3, 1] }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="size-2.5 rounded-full bg-amber-400"
        />
      </motion.button>
    )
  }

  return (
    <motion.button
      type="button"
      onClick={onCycle}
      aria-label="เปลี่ยนสถานะ"
      whileTap={reduced ? undefined : { scale: 0.9 }}
      className={`${base} bg-transparent hover:bg-white/5`}
      style={{ borderColor: `${color}55` }}
    />
  )
}

export function AssignmentCard({
  assignment,
  progress,
  subject,
  onStatusChange,
  onDone,
  highlightToggle = false,
}: AssignmentCardProps) {
  const reducedRoot = useReducedMotion()
  const status = progress?.status ?? 'todo'
  const overdue = isOverdue(assignment.due_date) && status !== 'done'
  const days = daysUntil(assignment.due_date)
  const [expanded, setExpanded] = useState(false)
  const hasDescription = Boolean(assignment.description?.trim())
  const color = subject?.color ?? '#71717a'

  const x = useMotionValue(0)
  const swipeOpacity = useTransform(x, [0, 80], [0, 1])
  const dragging = useRef(false)

  function handleDragEnd() {
    if (x.get() > 80) {
      animate(x, 0, { duration: 0.2 })
      if (status !== 'done') {
        onStatusChange(assignment.id, 'done')
        onDone()
      }
    } else {
      animate(x, 0, { type: 'spring', stiffness: 300, damping: 30 })
    }
    setTimeout(() => {
      dragging.current = false
    }, 50)
  }

  function cycleStatus() {
    const next = STATUS_CYCLE[status]
    onStatusChange(assignment.id, next)
    if (next === 'done') onDone()
  }

  function toggleExpand() {
    if (dragging.current) return
    if (!hasDescription) return
    setExpanded((e) => !e)
  }

  const dueLabel =
    days === 0
      ? 'วันนี้'
      : days === 1
      ? 'พรุ่งนี้'
      : days < 0
      ? `เกิน ${Math.abs(days)} วัน`
      : `อีก ${days} วัน`

  return (
    <div className="relative overflow-hidden rounded-xl">
      <motion.div
        style={{ opacity: swipeOpacity }}
        className="absolute inset-y-0 left-0 flex items-center px-5 bg-emerald-500/20 pointer-events-none"
      >
        <Check className="size-5 text-emerald-300" strokeWidth={2.5} />
        <span className="ml-2 text-xs font-medium text-emerald-300">เสร็จแล้ว</span>
      </motion.div>

      <motion.div
        style={{ x }}
        drag="x"
        dragConstraints={{ left: 0, right: 120 }}
        dragElastic={0.1}
        onDragStart={() => {
          dragging.current = true
        }}
        onDragEnd={handleDragEnd}
        className={`relative bg-card border rounded-xl transition-all hover:shadow-md hover:shadow-primary/5 ${
          overdue
            ? 'border-red-500/40'
            : status === 'done'
            ? 'border-border/60 opacity-60'
            : 'border-border'
        }`}
      >
        <div
          className="absolute left-0 top-0 bottom-0 w-1 rounded-l-xl"
          style={{ backgroundColor: color }}
        />

        <div className="flex items-start gap-3 p-4 pl-5">
          <div className="relative pt-0.5">
            {highlightToggle && status !== 'done' && (
              <motion.span
                aria-hidden
                className="pointer-events-none absolute left-1/2 top-1/2 size-7 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-primary"
                initial={false}
                animate={
                  reducedRoot
                    ? { opacity: 1, scale: 1 }
                    : { scale: [1, 1.5, 1.5], opacity: [0.7, 0, 0] }
                }
                transition={
                  reducedRoot
                    ? { duration: 0 }
                    : { duration: 1.6, repeat: Infinity, ease: 'easeOut' }
                }
              />
            )}
            <StatusToggle status={status} color={color} onCycle={cycleStatus} />
          </div>

          <button
            type="button"
            onClick={toggleExpand}
            className={`flex-1 min-w-0 text-left ${hasDescription ? 'cursor-pointer' : 'cursor-default'}`}
          >
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className="text-[11px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded-md"
                style={{ backgroundColor: `${color}22`, color }}
              >
                {subject?.name ?? assignment.subject_id}
              </span>
              <span className="text-xs text-muted-foreground">
                คาบ {assignment.assigned_period}
              </span>
              <span className="text-xs text-muted-foreground">
                · มอบหมาย {formatShortDate(assignment.assigned_date)}
              </span>
              {overdue && (
                <span className="inline-flex items-center gap-1 text-xs text-red-400 font-medium">
                  <span className="relative flex size-2">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75 motion-safe:animate-ping" />
                    <span className="relative inline-flex size-2 rounded-full bg-red-500" />
                  </span>
                  เกินกำหนด
                </span>
              )}
            </div>
            <p
              className={`mt-1.5 text-sm font-medium leading-snug ${
                status === 'done' ? 'text-muted-foreground line-through' : 'text-foreground'
              }`}
            >
              {assignment.title}
            </p>
            <AnimatePresence initial={false}>
              {hasDescription && expanded && (
                <motion.div
                  key="desc"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  className="overflow-hidden"
                >
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground whitespace-pre-wrap">
                    {assignment.description}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
            {hasDescription && !expanded && (
              <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                <ChevronDown className="size-3" />
                ดูรายละเอียด
              </p>
            )}
          </button>

          <div className="shrink-0 flex flex-col items-end gap-1.5">
            <span
              className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-md ${
                overdue
                  ? 'bg-red-500/15 text-red-400'
                  : days <= 1
                  ? 'bg-amber-500/15 text-amber-300'
                  : 'bg-white/5 text-muted-foreground'
              }`}
            >
              <Clock className="size-3" />
              {dueLabel}
            </span>
            <span className="text-[11px] text-muted-foreground">
              {formatDate(assignment.due_date)}
            </span>
          </div>
        </div>

        <span className="sr-only">สถานะ: {STATUS_LABELS[status]}</span>
      </motion.div>
    </div>
  )
}
