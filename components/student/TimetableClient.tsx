'use client'

import { useState, useMemo, useEffect } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, LogOut, MapPin } from 'lucide-react'
import { useTimetable } from '@/lib/hooks/useTimetable'
import { Skeleton } from '@/components/ui/skeleton'
import { SubjectIcon } from '@/components/icons/SubjectIcon'
import { useReducedMotion } from '@/lib/hooks/use-reduced-motion'
import { logout } from '@/lib/actions/auth'
import { Subject, Timetable } from '@/lib/types'

const DAYS = [
  { id: 'monday', label: 'จันทร์', short: 'จ' },
  { id: 'tuesday', label: 'อังคาร', short: 'อ' },
  { id: 'wednesday', label: 'พุธ', short: 'พ' },
  { id: 'thursday', label: 'พฤหัส', short: 'พฤ' },
  { id: 'friday', label: 'ศุกร์', short: 'ศ' },
] as const

type DayId = (typeof DAYS)[number]['id']

const NON_ACADEMIC = new Set(['LUNCH', 'CLUB', 'MEETING', 'HOMEROOM'])

function todayId(): DayId {
  const idx = new Date().getDay()
  if (idx >= 1 && idx <= 5) return DAYS[idx - 1].id
  return 'monday'
}

interface TimetableClientProps {
  studentId: string
  isAdmin: boolean
}

export function TimetableClient({ studentId, isAdmin }: TimetableClientProps) {
  const reduced = useReducedMotion() ?? false
  const { data: timetable, isLoading } = useTimetable()
  const [selectedDay, setSelectedDay] = useState<DayId>('monday')

  useEffect(() => {
    setSelectedDay(todayId())
  }, [])

  const subjectMap = useMemo(() => {
    const out: Record<string, Subject> = {}
    for (const s of timetable?.subjects ?? []) out[s.id] = s
    return out
  }, [timetable])

  const slots = useMemo(() => {
    if (!timetable) return []
    return [...(timetable.schedule[selectedDay] ?? [])].sort(
      (a, b) => a.period - b.period,
    )
  }, [timetable, selectedDay])

  const today = todayId()
  const backHref = isAdmin ? '/admin' : '/'

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-20 border-b border-border bg-background/85 backdrop-blur-md">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Link
              href={backHref}
              aria-label="กลับ"
              className="p-2 -ml-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
            >
              <ArrowLeft className="size-4" />
            </Link>
            <span className="size-7 rounded-lg bg-primary/15 border border-primary/20 flex items-center justify-center shrink-0">
              <span className="size-2 rounded-full bg-primary" />
            </span>
            <span className="font-semibold tracking-tight truncate">ตารางเรียน</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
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

      <main className="max-w-2xl mx-auto px-4 py-5 space-y-5">
        <div
          role="tablist"
          aria-label="เลือกวัน"
          className="flex gap-1.5 overflow-x-auto pb-1 -mx-4 px-4 snap-x snap-mandatory"
        >
          {DAYS.map((d) => {
            const active = d.id === selectedDay
            const isToday = d.id === today
            return (
              <button
                key={d.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedDay(d.id)}
                className={`relative shrink-0 snap-start min-w-[64px] h-12 px-3 rounded-xl text-sm font-medium border transition-colors cursor-pointer ${
                  active
                    ? 'border-primary text-primary-foreground'
                    : 'border-border bg-secondary text-muted-foreground hover:text-foreground'
                }`}
                style={
                  active
                    ? { backgroundColor: 'var(--primary)' }
                    : undefined
                }
              >
                <span className="flex flex-col items-center justify-center leading-none gap-0.5">
                  <span className="text-[10px] font-medium tracking-wide opacity-80">
                    {d.short}
                  </span>
                  <span className="text-sm">{d.label}</span>
                </span>
                {isToday && !active && (
                  <span className="absolute -top-1 -right-1 size-2 rounded-full bg-primary ring-2 ring-background" />
                )}
              </button>
            )
          })}
        </div>

        {selectedDay === today ? (
          <p className="text-xs text-muted-foreground">
            วันนี้คือวัน{DAYS.find((d) => d.id === today)?.label}
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">
            กำลังดูวัน{DAYS.find((d) => d.id === selectedDay)?.label}
          </p>
        )}

        {isLoading ? (
          <div className="space-y-2.5">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-xl" />
            ))}
          </div>
        ) : slots.length === 0 ? (
          <div className="text-sm text-muted-foreground py-12 text-center border border-dashed border-border rounded-2xl">
            ไม่มีคาบในวันนี้
          </div>
        ) : (
          <AnimatePresence mode="wait" initial={false}>
            <motion.ul
              key={selectedDay}
              initial={reduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="space-y-2.5 list-none"
            >
              {slots.map((slot, i) => (
                <PeriodRow
                  key={`${slot.period}-${slot.subject_id}`}
                  period={slot.period}
                  subjectId={slot.subject_id}
                  room={slot.room}
                  subject={subjectMap[slot.subject_id]}
                  index={i}
                  reduced={reduced}
                />
              ))}
            </motion.ul>
          </AnimatePresence>
        )}
      </main>
    </div>
  )
}

interface PeriodRowProps {
  period: number
  subjectId: string
  room: string
  subject: Subject | undefined
  index: number
  reduced: boolean
}

function PeriodRow({
  period,
  subjectId,
  room,
  subject,
  index,
  reduced,
}: PeriodRowProps) {
  const color = subject?.color ?? '#71717a'
  const muted = NON_ACADEMIC.has(subjectId)
  return (
    <motion.li
      initial={reduced ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut', delay: Math.min(index, 8) * 0.025 }}
      className={`relative overflow-hidden rounded-xl border ${
        muted ? 'bg-muted/30 border-border/60' : 'bg-card border-border'
      }`}
    >
      <span
        aria-hidden
        className="absolute left-0 top-0 bottom-0 w-1"
        style={{ backgroundColor: color }}
      />
      <div className="flex items-center gap-3 p-3.5 pl-4">
        <span
          className="size-10 shrink-0 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: `${color}22`, color }}
        >
          <SubjectIcon
            name={subject?.icon ?? 'book-open'}
            className="size-5"
            strokeWidth={2}
          />
        </span>
        <div className="min-w-0 flex-1">
          <p
            className={`text-sm font-semibold leading-tight truncate ${
              muted ? 'text-foreground/80' : 'text-foreground'
            }`}
          >
            {subject?.name ?? subjectId}
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground tabular-nums truncate">
            {subjectId}
            {room && room !== '-' && (
              <>
                <span className="mx-1.5">·</span>
                <span className="inline-flex items-center gap-0.5">
                  <MapPin className="size-2.5" />
                  {room}
                </span>
              </>
            )}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
            คาบ
          </p>
          <p className="text-base font-semibold tabular-nums leading-none">{period}</p>
        </div>
      </div>
    </motion.li>
  )
}
