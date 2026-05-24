'use client'

import { useState, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'
import { LogOut, X, CalendarDays, ChevronDown, Calendar } from 'lucide-react'
import Link from 'next/link'
import { AssignmentCard } from '@/components/student/AssignmentCard'
import { StudentCalendar } from '@/components/student/StudentCalendar'
import { MarkDoneHint } from '@/components/student/MarkDoneHint'
import { TestReminderBanner } from '@/components/student/TestReminderBanner'
import { Skeleton } from '@/components/ui/skeleton'
import { AnimatedNumber } from '@/components/ui/animated-number'
import { Greeting } from '@/components/ui/greeting'
import { useProgress } from '@/lib/hooks/useProgress'
import { useTimetable } from '@/lib/hooks/useTimetable'
import { createClient } from '@/lib/supabase/client'
import { useQuery } from '@tanstack/react-query'
import { Assignment, StudentProgress, Test } from '@/lib/types'
import { logout } from '@/lib/actions/auth'

function useAssignments() {
  const supabase = createClient()
  return useQuery({
    queryKey: ['assignments'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('assignments')
        .select('*')
        .order('due_date', { ascending: true })
      if (error) throw error
      return data as Assignment[]
    },
  })
}

function useTests() {
  const supabase = createClient()
  return useQuery({
    queryKey: ['tests'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('tests')
        .select('*')
        .order('test_date', { ascending: true })
      if (error) throw error
      return data as Test[]
    },
  })
}

interface DashboardClientProps {
  studentId: string
  studentName?: string | null
}

type Bucket = 'overdue' | 'today' | 'week' | 'later' | 'done'

const BUCKET_META: Record<Bucket, { label: string; tone: string; dot: string }> = {
  overdue: { label: 'เกินกำหนด', tone: 'text-red-400', dot: 'bg-red-500' },
  today: { label: 'วันนี้', tone: 'text-amber-300', dot: 'bg-amber-400' },
  week: { label: 'สัปดาห์นี้', tone: 'text-foreground', dot: 'bg-primary' },
  later: { label: 'ต่อไป', tone: 'text-muted-foreground', dot: 'bg-zinc-500' },
  done: { label: 'เสร็จแล้ว', tone: 'text-emerald-400', dot: 'bg-emerald-500' },
}

function startOfDay(d: Date) {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

function bucketFor(a: Assignment, status: StudentProgress['status']): Bucket {
  if (status === 'done') return 'done'
  const today = startOfDay(new Date())
  const due = startOfDay(new Date(a.due_date))
  const diff = Math.round((due.getTime() - today.getTime()) / 86_400_000)
  if (diff < 0) return 'overdue'
  if (diff === 0) return 'today'
  if (diff <= 7) return 'week'
  return 'later'
}

function formatDateLabel(date: Date) {
  return date.toLocaleDateString('th-TH', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    calendar: 'gregory',
  })
}

export function DashboardClient({ studentId, studentName }: DashboardClientProps) {
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined)
  const [mobileCalendarOpen, setMobileCalendarOpen] = useState(false)
  const [showDone, setShowDone] = useState(false)

  const { data: timetable } = useTimetable()
  const { data: assignments = [], isLoading: assignmentsLoading } = useAssignments()
  const { data: tests = [] } = useTests()
  const { data: progressList = [], updateStatus } = useProgress(studentId)

  const subjects = timetable?.subjects ?? []

  const getProgress = useCallback(
    (assignmentId: string) => progressList.find((p) => p.assignment_id === assignmentId),
    [progressList],
  )

  const getSubject = useCallback(
    (subjectId: string) => subjects.find((s) => s.id === subjectId),
    [subjects],
  )

  const filtered = useMemo(() => {
    return assignments.filter((a) => {
      if (selectedSubject && a.subject_id !== selectedSubject) return false
      if (
        selectedDate &&
        new Date(a.due_date).toDateString() !== selectedDate.toDateString()
      ) {
        return false
      }
      return true
    })
  }, [assignments, selectedSubject, selectedDate])

  const grouped = useMemo(() => {
    const out: Record<Bucket, Assignment[]> = {
      overdue: [],
      today: [],
      week: [],
      later: [],
      done: [],
    }
    for (const a of filtered) {
      const status = getProgress(a.id)?.status ?? 'todo'
      out[bucketFor(a, status)].push(a)
    }
    return out
  }, [filtered, getProgress])

  const usedSubjectIds = useMemo(
    () => new Set(assignments.map((a) => a.subject_id)),
    [assignments],
  )
  const visibleSubjects = subjects.filter((s) => usedSubjectIds.has(s.id))

  const stats = useMemo(() => {
    const total = filtered.length
    const doneCount = filtered.filter(
      (a) => (getProgress(a.id)?.status ?? 'todo') === 'done',
    ).length
    const overdueCount = grouped.overdue.length
    const todayCount = grouped.today.length
    return { total, doneCount, overdueCount, todayCount }
  }, [filtered, getProgress, grouped])

  const handleDone = useCallback(() => {
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.7 },
      colors: ['#22c55e', '#86efac', '#ffffff'],
    })
  }, [])

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate((prev) =>
      prev?.toDateString() === date?.toDateString() ? undefined : date,
    )
  }

  const hintAssignmentId = useMemo(() => {
    for (const bucket of ['overdue', 'today', 'week', 'later'] as Bucket[]) {
      const first = grouped[bucket][0]
      if (first) return first.id
    }
    return null
  }, [grouped])

  const renderBucket = (bucket: Bucket) => {
    const list = grouped[bucket]
    if (list.length === 0) return null
    if (bucket === 'done' && !showDone) {
      return (
        <div key={bucket}>
          <button
            type="button"
            onClick={() => setShowDone(true)}
            className="w-full flex items-center justify-between text-left py-2 px-3 -mx-3 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <span className={`size-2 rounded-full ${BUCKET_META[bucket].dot}`} />
              <span className={`text-sm font-semibold ${BUCKET_META[bucket].tone}`}>
                {BUCKET_META[bucket].label}
              </span>
              <span className="text-xs text-muted-foreground">{list.length}</span>
            </span>
            <ChevronDown className="size-4 text-muted-foreground" />
          </button>
        </div>
      )
    }

    return (
      <section key={bucket} className="space-y-3">
        <div className="flex items-center gap-2">
          <span className={`size-2 rounded-full ${BUCKET_META[bucket].dot}`} />
          <h2 className={`text-sm font-semibold ${BUCKET_META[bucket].tone}`}>
            {BUCKET_META[bucket].label}
          </h2>
          <span className="text-xs text-muted-foreground">{list.length}</span>
          {bucket === 'done' && showDone && (
            <button
              type="button"
              onClick={() => setShowDone(false)}
              className="ml-auto text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              ซ่อน
            </button>
          )}
        </div>
        <div className="space-y-2.5">
          {list.map((assignment, i) => (
            <motion.div
              key={assignment.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ delay: Math.min(i, 6) * 0.03, duration: 0.2 }}
            >
              <AssignmentCard
                assignment={assignment}
                progress={getProgress(assignment.id)}
                subject={getSubject(assignment.subject_id)}
                onStatusChange={(id, status) =>
                  updateStatus.mutate({ assignment_id: id, status })
                }
                onDone={handleDone}
                highlightToggle={assignment.id === hintAssignmentId}
              />
            </motion.div>
          ))}
        </div>
      </section>
    )
  }

  const filterActive = selectedSubject !== null || selectedDate !== undefined
  const calendarBlock = (
    <StudentCalendar
      assignments={assignments}
      subjects={subjects}
      tests={tests}
      selected={selectedDate}
      onSelect={handleDateSelect}
    />
  )

  const worksHeader = selectedDate ? (
    <div className="flex items-center justify-between gap-2 pb-3 border-b border-border">
      <div>
        <p className="text-[11px] uppercase tracking-wide text-muted-foreground font-medium">
          งานในวันที่
        </p>
        <p className="text-sm font-semibold text-foreground">
          {formatDateLabel(selectedDate)}
        </p>
      </div>
      <button
        type="button"
        onClick={() => setSelectedDate(undefined)}
        className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
      >
        <X className="size-3" />
        ล้าง
      </button>
    </div>
  ) : (
    <div className="pb-3 border-b border-border">
      <p className="text-[11px] uppercase tracking-wide text-muted-foreground font-medium">
        งานที่ใกล้กำหนดส่ง
      </p>
      <p className="text-sm font-semibold text-foreground">
        {stats.total > 0 ? `${stats.total} งาน` : 'ไม่พบงาน'}
      </p>
    </div>
  )

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="size-7 rounded-lg bg-primary/15 border border-primary/20 flex items-center justify-center">
              <span className="size-2 rounded-full bg-primary" />
            </span>
            <span className="font-semibold tracking-tight">wc20works</span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/timetable"
              className="inline-flex items-center gap-1.5 px-3 h-9 text-sm text-muted-foreground hover:text-foreground hover:bg-secondary rounded-lg transition-colors cursor-pointer"
            >
              <Calendar className="size-4" />
              <span className="hidden sm:inline">ตารางเรียน</span>
            </Link>
            <span className="text-xs font-medium text-muted-foreground bg-secondary rounded-full px-3 py-1">
              {studentId}
            </span>
            <form action={logout}>
              <button
                type="submit"
                className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
                title="ออกจากระบบ"
                aria-label="ออกจากระบบ"
              >
                <LogOut className="size-4" />
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-5">
        <Greeting
          name={studentName?.trim() || studentId}
          role="student"
          subtitle="ไม่ว่าจะผ่านมากี่สนามสอบ แต่คำตอบก็ยังเป็นเธอ"
        />
        <TestReminderBanner />
        <section className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {assignmentsLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="rounded-xl bg-card border border-border px-4 py-3 space-y-2"
              >
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-7 w-16" />
              </div>
            ))
          ) : (
            <>
              <StatCard label="เกินกำหนด" value={stats.overdueCount} tone="red" />
              <StatCard label="วันนี้" value={stats.todayCount} tone="amber" />
              <StatCard
                label="ความคืบหน้า"
                value={`${stats.doneCount}/${stats.total}`}
                tone="primary"
              />
              <StatCard label="ทั้งหมด" value={stats.total} tone="muted" />
            </>
          )}
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-6 items-start">
          <aside className="space-y-3 lg:sticky lg:top-[4.5rem]">
            <div className="hidden lg:block">{calendarBlock}</div>

            <button
              type="button"
              onClick={() => setMobileCalendarOpen((v) => !v)}
              className={`lg:hidden w-full inline-flex items-center justify-between gap-1.5 text-xs font-medium px-4 h-11 rounded-xl border transition-colors cursor-pointer ${
                mobileCalendarOpen || selectedDate
                  ? 'bg-primary/15 border-primary/40 text-primary'
                  : 'bg-secondary border-border text-muted-foreground hover:text-foreground'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-4" />
                ปฏิทิน
              </span>
              <ChevronDown
                className={`size-4 transition-transform ${
                  mobileCalendarOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence initial={false}>
              {mobileCalendarOpen && (
                <motion.div
                  key="mobile-calendar"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="lg:hidden overflow-hidden"
                >
                  {calendarBlock}
                </motion.div>
              )}
            </AnimatePresence>
          </aside>

          <section className="space-y-5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {visibleSubjects.length > 0 && (
                <select
                  value={selectedSubject ?? ''}
                  onChange={(e) => setSelectedSubject(e.target.value || null)}
                  className="bg-secondary border border-border rounded-xl h-9 px-3 text-sm text-foreground cursor-pointer"
                >
                  <option value="">ทุกวิชา</option>
                  {visibleSubjects.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              )}
              {filterActive && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSubject(null)
                    setSelectedDate(undefined)
                  }}
                  className="ml-auto inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  <X className="size-3" />
                  ล้างตัวกรอง
                </button>
              )}
            </div>

            <div className="bg-card border border-border rounded-2xl p-5 space-y-5">
              <MarkDoneHint visible={true} />
              {worksHeader}
              <div className="space-y-6">
                <AnimatePresence mode="popLayout">
                  {filtered.length === 0 ? (
                    <motion.div
                      key="empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center py-12 border border-dashed border-border rounded-xl"
                    >
                      <p className="text-sm text-muted-foreground">
                        {selectedDate
                          ? 'ไม่มีงานในวันนี้'
                          : 'ไม่พบงานที่มอบหมาย'}
                      </p>
                      {filterActive && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedSubject(null)
                            setSelectedDate(undefined)
                          }}
                          className="mt-3 text-xs text-primary hover:underline cursor-pointer"
                        >
                          ล้างตัวกรอง
                        </button>
                      )}
                    </motion.div>
                  ) : (
                    (['overdue', 'today', 'week', 'later', 'done'] as Bucket[]).map(
                      renderBucket,
                    )
                  )}
                </AnimatePresence>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}

function StatCard({
  label,
  value,
  tone,
}: {
  label: string
  value: number | string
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
      <p className="text-[11px] uppercase tracking-wide text-muted-foreground font-medium">
        {label}
      </p>
      <p className={`mt-1 text-xl font-semibold tabular-nums ${toneClass}`}>
        {typeof value === 'number' ? <AnimatedNumber value={value} /> : value}
      </p>
    </div>
  )
}
