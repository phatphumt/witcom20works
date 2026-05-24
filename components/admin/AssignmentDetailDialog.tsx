'use client'

import { useEffect, useState, useActionState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { AssignmentForm } from './AssignmentForm'
import { Button } from '@/components/ui/button'
import { Assignment, Subject } from '@/lib/types'
import { deleteAssignment } from '@/lib/actions/assignments'
import { useReducedMotion } from '@/lib/hooks/use-reduced-motion'
import {
  Pencil,
  Trash2,
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  Clock,
  Hash,
  AlertCircle,
} from 'lucide-react'

interface AssignmentDetailDialogProps {
  open: boolean
  assignment: Assignment | undefined
  subject: Subject | undefined
  done: number
  total: number
  week: number | null
  initialMode: 'view' | 'edit' | 'delete-confirm'
  onClose: () => void
  onMutated: () => void
}

function formatLong(s: string) {
  return new Date(s).toLocaleDateString('th-TH', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    calendar: 'gregory',
  })
}

export function AssignmentDetailDialog({
  open,
  assignment,
  subject,
  done,
  total,
  week,
  initialMode,
  onClose,
  onMutated,
}: AssignmentDetailDialogProps) {
  const [mode, setMode] = useState<'view' | 'edit' | 'delete-confirm'>(initialMode)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (open) setMode(initialMode)
  }, [open, initialMode, assignment?.id])

  if (!assignment) {
    return (
      <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
        <DialogContent className="sm:max-w-md" />
      </Dialog>
    )
  }

  const color = subject?.color ?? '#71717a'

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <AnimatePresence mode="wait">
          {mode === 'view' && (
            <motion.div
              key="view"
              initial={reduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="space-y-4"
            >
              <ViewPanel
                assignment={assignment}
                subject={subject}
                color={color}
                done={done}
                total={total}
                week={week}
                onEdit={() => setMode('edit')}
                onDelete={() => setMode('delete-confirm')}
              />
            </motion.div>
          )}

          {mode === 'edit' && (
            <motion.div
              key="edit"
              initial={reduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="space-y-4"
            >
              <header className="flex items-center justify-between gap-2">
                <div>
                  <DialogTitle className="text-base">แก้ไขงาน</DialogTitle>
                  <DialogDescription className="text-xs">
                    {assignment.title}
                  </DialogDescription>
                </div>
                <button
                  type="button"
                  onClick={() => setMode('view')}
                  className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  <ArrowLeft className="size-3" />
                  กลับ
                </button>
              </header>
              <AssignmentForm
                mode="edit"
                initial={assignment}
                onSuccess={() => {
                  onMutated()
                  setTimeout(() => onClose(), 600)
                }}
              />
            </motion.div>
          )}

          {mode === 'delete-confirm' && (
            <motion.div
              key="delete"
              initial={reduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="space-y-4"
            >
              <DeleteConfirmPanel
                assignment={assignment}
                onCancel={() => setMode('view')}
                onDeleted={() => {
                  onMutated()
                  onClose()
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  )
}

function ViewPanel({
  assignment: a,
  subject,
  color,
  done,
  total,
  week,
  onEdit,
  onDelete,
}: {
  assignment: Assignment
  subject: Subject | undefined
  color: string
  done: number
  total: number
  week: number | null
  onEdit: () => void
  onDelete: () => void
}) {
  const inProgress = 0
  const todo = total - done - inProgress
  const donePct = total > 0 ? (done / total) * 100 : 0

  return (
    <>
      <header className="space-y-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className="text-[11px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded-md"
            style={{ backgroundColor: `${color}22`, color }}
          >
            {subject?.name ?? a.subject_id}
          </span>
          <span className="text-xs text-muted-foreground inline-flex items-center gap-1">
            <Hash className="size-3" />
            คาบ {a.assigned_period}
          </span>
          {week != null && (
            <span className="text-xs text-muted-foreground">สัปดาห์ {week}</span>
          )}
        </div>
        <DialogTitle className="text-base leading-snug">{a.title}</DialogTitle>
        {a.description && (
          <DialogDescription className="text-sm whitespace-pre-wrap leading-relaxed">
            {a.description}
          </DialogDescription>
        )}
      </header>

      <div className="grid grid-cols-2 gap-3 text-xs">
        <div className="rounded-lg bg-secondary/40 border border-border/60 p-3">
          <p className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wide text-muted-foreground font-medium">
            <CalendarDays className="size-3" />
            มอบหมาย
          </p>
          <p className="mt-1 text-sm font-medium">{formatLong(a.assigned_date)}</p>
        </div>
        <div className="rounded-lg bg-secondary/40 border border-border/60 p-3">
          <p className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wide text-muted-foreground font-medium">
            <Clock className="size-3" />
            กำหนดส่ง
          </p>
          <p className="mt-1 text-sm font-medium">{formatLong(a.due_date)}</p>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <p className="text-muted-foreground">ความคืบหน้าของชั้นเรียน</p>
          <p className="font-medium tabular-nums">
            {done}/{total} เสร็จ
          </p>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800/60">
          <span
            className="block h-full bg-emerald-500 transition-all"
            style={{ width: `${donePct}%` }}
          />
        </div>
        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            เสร็จ {done}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="size-1.5 rounded-full bg-zinc-600" />
            ยังไม่เสร็จ {todo + inProgress}
          </span>
        </div>
      </div>

      <footer className="flex items-center justify-end gap-2 pt-2 border-t border-border">
        <Button
          type="button"
          onClick={onDelete}
          variant="outline"
          className="text-red-400 border-red-500/40 hover:bg-red-500/10 hover:text-red-300 cursor-pointer"
        >
          <Trash2 className="size-4" />
          ลบ
        </Button>
        <Button
          type="button"
          onClick={onEdit}
          className="bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer"
        >
          <Pencil className="size-4" />
          แก้ไข
        </Button>
      </footer>
    </>
  )
}

function DeleteConfirmPanel({
  assignment,
  onCancel,
  onDeleted,
}: {
  assignment: Assignment
  onCancel: () => void
  onDeleted: () => void
}) {
  const [state, action, pending] = useActionState(deleteAssignment, undefined)
  const lastSuccessRef = useRef<unknown>(null)

  useEffect(() => {
    if (!state?.success || lastSuccessRef.current === state) return
    lastSuccessRef.current = state
    onDeleted()
  }, [state, onDeleted])

  return (
    <>
      <header className="flex items-start gap-3">
        <span className="size-9 shrink-0 rounded-full bg-red-500/15 flex items-center justify-center">
          <AlertTriangle className="size-4 text-red-400" />
        </span>
        <div>
          <DialogTitle className="text-base">ลบงานนี้?</DialogTitle>
          <DialogDescription className="text-sm">
            “{assignment.title}” จะถูกลบถาวร
            <br />
            <span className="text-amber-300/90 inline-flex items-center gap-1 mt-1">
              <AlertCircle className="size-3" />
              ความคืบหน้าของนักเรียนทั้งหมดจะหายไปด้วย
            </span>
          </DialogDescription>
        </div>
      </header>

      {state?.error && (
        <p className="inline-flex items-center gap-1 text-sm text-red-400">
          <AlertCircle className="size-4" />
          {state.error}
        </p>
      )}

      <form action={action} className="flex items-center justify-end gap-2 pt-2 border-t border-border">
        <input type="hidden" name="id" value={assignment.id} />
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={pending}
          className="cursor-pointer"
        >
          ยกเลิก
        </Button>
        <Button
          type="submit"
          disabled={pending}
          className="bg-red-500 hover:bg-red-500/90 text-white cursor-pointer"
        >
          <Trash2 className="size-4" />
          {pending ? 'กำลังลบ...' : 'ลบงาน'}
        </Button>
      </form>
    </>
  )
}
