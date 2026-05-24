'use client'

import { useState, useEffect, useMemo, useActionState, useRef } from 'react'
import { motion, useAnimationControls } from 'framer-motion'
import confetti from 'canvas-confetti'
import { useQueryClient } from '@tanstack/react-query'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { DatePickerButton } from '@/components/ui/date-picker-button'
import { addAssignment, updateAssignment } from '@/lib/actions/assignments'
import { useTimetable, getSubjectForPeriod } from '@/lib/hooks/useTimetable'
import { useReducedMotion } from '@/lib/hooks/use-reduced-motion'
import { Assignment } from '@/lib/types'
import { AlertCircle, CheckCircle2 } from 'lucide-react'

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']

function getDayName(date: Date) {
  return DAYS[date.getDay() - 1] ?? 'monday'
}

function formatDateInput(date: Date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function startOfDay(d: Date) {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

interface AssignmentFormProps {
  mode?: 'create' | 'edit'
  initial?: Assignment
  onSuccess?: () => void
}

export function AssignmentForm({
  mode = 'create',
  initial,
  onSuccess,
}: AssignmentFormProps) {
  const action = mode === 'edit' ? updateAssignment : addAssignment
  const [state, formAction, pending] = useActionState(action, undefined)
  const { data: timetable } = useTimetable()
  const reduced = useReducedMotion()
  const submitControls = useAnimationControls()
  const lastSuccessRef = useRef<unknown>(null)
  const queryClient = useQueryClient()

  const [assignedDate, setAssignedDate] = useState<Date>(() =>
    initial ? new Date(initial.assigned_date) : new Date(),
  )
  const [selectedPeriod, setSelectedPeriod] = useState<number | null>(
    initial?.assigned_period ?? null,
  )
  const [resolvedSubject, setResolvedSubject] = useState<string>(
    initial?.subject_id ?? '',
  )
  const [dueDate, setDueDate] = useState<Date | undefined>(
    initial ? new Date(initial.due_date) : undefined,
  )
  const [title, setTitle] = useState<string>(initial?.title ?? '')
  const [description, setDescription] = useState<string>(initial?.description ?? '')

  useEffect(() => {
    if (timetable && selectedPeriod) {
      const day = getDayName(assignedDate)
      const subject = getSubjectForPeriod(timetable, day, selectedPeriod)
      setResolvedSubject(subject ?? '')
    }
  }, [timetable, assignedDate, selectedPeriod])

  useEffect(() => {
    if (dueDate && startOfDay(dueDate) < startOfDay(assignedDate)) {
      setDueDate(undefined)
    }
  }, [assignedDate, dueDate])

  useEffect(() => {
    if (!state?.success || lastSuccessRef.current === state) return
    lastSuccessRef.current = state
    if (!reduced) {
      submitControls.start({
        scale: [1, 1.12, 1],
        transition: { duration: 0.4, ease: 'easeOut' },
      })
    }
    if (mode === 'create') {
      confetti({
        particleCount: 60,
        spread: 55,
        origin: { y: 0.8 },
        colors: ['#a78bfa', '#22c55e', '#fbbf24', '#ffffff'],
      })
      setTitle('')
      setDescription('')
      setSelectedPeriod(null)
      setResolvedSubject('')
      setDueDate(undefined)
      setAssignedDate(new Date())
    }
    queryClient.invalidateQueries({ queryKey: ['progress-overview'] })
    onSuccess?.()
  }, [state, reduced, submitControls, mode, onSuccess, queryClient])

  const subjects = timetable?.subjects ?? []
  const subjectMeta = useMemo(
    () => subjects.find((s) => s.id === resolvedSubject),
    [subjects, resolvedSubject],
  )
  const subjectColor = subjectMeta?.color
  const submitLabel = mode === 'edit' ? (pending ? 'กำลังบันทึก...' : 'บันทึก') : pending ? 'กำลังเพิ่ม...' : 'เพิ่มงาน'
  const successLabel = mode === 'edit' ? 'บันทึกสำเร็จ' : 'เพิ่มงานสำเร็จ'

  return (
    <form action={formAction} className="space-y-5">
      {mode === 'edit' && initial && (
        <input type="hidden" name="id" value={initial.id} />
      )}
      <input type="hidden" name="assigned_date" value={formatDateInput(assignedDate)} />
      <input type="hidden" name="assigned_period" value={selectedPeriod ?? ''} />
      <input type="hidden" name="subject_id" value={resolvedSubject} />
      <input
        type="hidden"
        name="due_date"
        value={dueDate ? formatDateInput(dueDate) : ''}
      />

      <div className="space-y-2">
        <Label className="text-foreground/80 text-sm">วันที่มอบหมาย</Label>
        <DatePickerButton
          value={assignedDate}
          onChange={setAssignedDate}
          ariaLabel="เลือกวันที่มอบหมาย"
        />
      </div>

      <div className="space-y-2">
        <Label className="text-foreground/80 text-sm">คาบ</Label>
        <div className="grid grid-cols-5 gap-1.5">
          {Array.from({ length: 10 }, (_, i) => i + 1).map((p) => {
            const active = selectedPeriod === p
            return (
              <motion.button
                key={p}
                type="button"
                onClick={() => setSelectedPeriod(p === selectedPeriod ? null : p)}
                whileHover={reduced ? undefined : { scale: 1.04 }}
                whileTap={reduced ? undefined : { scale: 0.92 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                className={`relative overflow-hidden h-11 rounded-lg text-sm font-medium border cursor-pointer ${
                  active ? 'shadow-sm' : 'hover:bg-secondary'
                }`}
                style={
                  active
                    ? {
                        backgroundColor: subjectColor ?? 'var(--primary)',
                        color: '#0a0a0a',
                        borderColor: subjectColor ?? 'var(--primary)',
                      }
                    : {
                        backgroundColor: 'transparent',
                        color: 'var(--muted-foreground)',
                        borderColor: 'var(--border)',
                      }
                }
                aria-pressed={active}
              >
                {active && !reduced && (
                  <motion.span
                    key={`ripple-${p}-${active}`}
                    className="pointer-events-none absolute inset-0 rounded-lg"
                    style={{ backgroundColor: '#ffffff' }}
                    initial={{ opacity: 0.35, scale: 0 }}
                    animate={{ opacity: 0, scale: 1.6 }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                  />
                )}
                <span className="relative z-10">{p}</span>
              </motion.button>
            )
          })}
        </div>
        {selectedPeriod && !resolvedSubject && (
          <p className="inline-flex items-center gap-1 text-xs text-amber-300">
            <AlertCircle className="size-3" />
            ไม่พบวิชาในตารางสำหรับ {getDayName(assignedDate)} คาบ {selectedPeriod}
          </p>
        )}
        {resolvedSubject && subjectMeta && (
          <motion.p
            key={resolvedSubject}
            initial={reduced ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="inline-flex items-center gap-1.5 text-xs font-medium"
            style={{ color: subjectColor }}
          >
            <span
              className="size-2 rounded-full"
              style={{ backgroundColor: subjectColor }}
            />
            {subjectMeta.name} · {resolvedSubject}
          </motion.p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="title" className="text-foreground/80 text-sm">
          ชื่องาน
        </Label>
        <Input
          id="title"
          name="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="เช่น ส่งรายงานแล็บ"
          className="bg-secondary border-border placeholder:text-muted-foreground rounded-xl h-11"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description" className="text-foreground/80 text-sm">
          รายละเอียด <span className="text-muted-foreground">(ไม่บังคับ)</span>
        </Label>
        <Input
          id="description"
          name="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="รายละเอียดเพิ่มเติม..."
          className="bg-secondary border-border placeholder:text-muted-foreground rounded-xl h-11"
        />
      </div>

      <div className="space-y-2">
        <Label className="text-foreground/80 text-sm">วันกำหนดส่ง</Label>
        <DatePickerButton
          value={dueDate}
          onChange={setDueDate}
          placeholder="เลือกวันกำหนดส่ง"
          disabled={(d) => startOfDay(d) < startOfDay(assignedDate)}
          ariaLabel="เลือกวันกำหนดส่ง"
        />
      </div>

      {state?.error && (
        <motion.p
          initial={reduced ? false : { opacity: 0, x: -4 }}
          animate={{ opacity: 1, x: 0 }}
          className="inline-flex items-center gap-1 text-sm text-red-400"
        >
          <AlertCircle className="size-4" />
          {state.error}
        </motion.p>
      )}
      {state?.success && (
        <motion.p
          initial={reduced ? false : { opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 18 }}
          className="inline-flex items-center gap-1 text-sm text-emerald-400"
        >
          <CheckCircle2 className="size-4" />
          {successLabel}
        </motion.p>
      )}

      <motion.div animate={submitControls}>
        <Button
          type="submit"
          disabled={pending || !selectedPeriod || !resolvedSubject || !dueDate}
          className="w-full h-11 rounded-xl font-medium bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40 cursor-pointer"
        >
          {submitLabel}
        </Button>
      </motion.div>
    </form>
  )
}
