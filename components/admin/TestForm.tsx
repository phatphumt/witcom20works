'use client'

import { useState, useEffect, useMemo, useActionState, useRef } from 'react'
import { motion, useAnimationControls } from 'framer-motion'
import confetti from 'canvas-confetti'
import { useQueryClient } from '@tanstack/react-query'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { DatePickerButton } from '@/components/ui/date-picker-button'
import { addTest } from '@/lib/actions/tests'
import { useTimetable } from '@/lib/hooks/useTimetable'
import { useReducedMotion } from '@/lib/hooks/use-reduced-motion'
import { AlertCircle, CheckCircle2 } from 'lucide-react'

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

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']

function getDayName(date: Date) {
  return DAYS[date.getDay() - 1] ?? null
}

export function TestForm() {
  const [state, formAction, pending] = useActionState(addTest, undefined)
  const { data: timetable } = useTimetable()
  const reduced = useReducedMotion()
  const submitControls = useAnimationControls()
  const lastSuccessRef = useRef<unknown>(null)
  const queryClient = useQueryClient()

  const [testDate, setTestDate] = useState<Date>(new Date())
  const [selectedSubject, setSelectedSubject] = useState<string>('')
  const [title, setTitle] = useState<string>('')
  const [description, setDescription] = useState<string>('')

  useEffect(() => {
    if (!state?.success || lastSuccessRef.current === state) return
    lastSuccessRef.current = state
    if (!reduced) {
      submitControls.start({
        scale: [1, 1.12, 1],
        transition: { duration: 0.4, ease: 'easeOut' },
      })
    }
    confetti({
      particleCount: 60,
      spread: 55,
      origin: { y: 0.8 },
      colors: ['#a78bfa', '#22c55e', '#fbbf24', '#ffffff'],
    })
    setTitle('')
    setDescription('')
    setSelectedSubject('')
    setTestDate(new Date())
    queryClient.invalidateQueries({ queryKey: ['tests'] })
  }, [state, reduced, submitControls, queryClient])

  const subjects = timetable?.subjects ?? []
  const subjectMeta = useMemo(
    () => subjects.find((s) => s.id === selectedSubject),
    [subjects, selectedSubject],
  )
  const subjectColor = subjectMeta?.color

  const subjectOnDay = useMemo(() => {
    if (!selectedSubject || !timetable) return true
    const day = getDayName(testDate)
    if (!day) return true
    return timetable.schedule[day]?.some((s) => s.subject_id === selectedSubject) ?? false
  }, [selectedSubject, testDate, timetable])

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="test_date" value={formatDateInput(testDate)} />
      <input type="hidden" name="subject_id" value={selectedSubject} />

      <div className="space-y-2">
        <Label className="text-foreground/80 text-sm">วิชา</Label>
        <select
          name="subject_id"
          value={selectedSubject}
          onChange={(e) => setSelectedSubject(e.target.value)}
          className="w-full bg-secondary border border-border rounded-xl h-11 px-3 text-sm text-foreground placeholder:text-muted-foreground cursor-pointer"
        >
          <option value="">เลือกวิชา</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} · {s.id}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="test-title" className="text-foreground/80 text-sm">
          ชื่อการสอบ
        </Label>
        <Input
          id="test-title"
          name="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="เช่น Midterm, Quiz 1"
          className="bg-secondary border-border placeholder:text-muted-foreground rounded-xl h-11"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="test-description" className="text-foreground/80 text-sm">
          หมายเหตุ <span className="text-muted-foreground">(ไม่บังคับ)</span>
        </Label>
        <Input
          id="test-description"
          name="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="เช่น บทที่ 1-5, ห้อง 101"
          className="bg-secondary border-border placeholder:text-muted-foreground rounded-xl h-11"
        />
      </div>

      <div className="space-y-2">
        <Label className="text-foreground/80 text-sm">วันที่สอบ</Label>
        <DatePickerButton
          value={testDate}
          onChange={setTestDate}
          ariaLabel="เลือกวันที่สอบ"
        />
      </div>

      {selectedSubject && !subjectOnDay && (
        <motion.p
          initial={reduced ? false : { opacity: 0, x: -4 }}
          animate={{ opacity: 1, x: 0 }}
          className="inline-flex items-center gap-1 text-sm text-amber-300"
        >
          <AlertCircle className="size-4" />
          วิชานี้ไม่มีในตารางสำหรับวันนั้น
        </motion.p>
      )}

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
          เพิ่มการสอบสำเร็จ
        </motion.p>
      )}

      <motion.div animate={submitControls}>
        <Button
          type="submit"
          disabled={pending || !selectedSubject || !title || !subjectOnDay}
          className="w-full h-11 rounded-xl font-medium bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40 cursor-pointer"
        >
          {pending ? 'กำลังเพิ่ม...' : 'เพิ่มการสอบ'}
        </Button>
      </motion.div>
    </form>
  )
}
