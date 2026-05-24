'use client'

import { useMemo, useActionState, useEffect, useRef, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { useTimetable } from '@/lib/hooks/useTimetable'
import { useReducedMotion } from '@/lib/hooks/use-reduced-motion'
import { deleteTest } from '@/lib/actions/tests'
import { Test, Subject } from '@/lib/types'
import { Trash2, Inbox, Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'

function formatDateLabel(s: string) {
  return new Date(s).toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    calendar: 'gregory',
  })
}

function daysUntil(dateStr: string) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(dateStr)
  target.setHours(0, 0, 0, 0)
  const diff = Math.round((target.getTime() - today.getTime()) / 86_400_000)
  return diff
}

function useTests() {
  const supabase = createClient()
  return useQuery({
    queryKey: ['tests'],
    queryFn: async (): Promise<Test[]> => {
      const { data } = await supabase
        .from('tests')
        .select('*')
        .order('test_date', { ascending: true })
      return data ?? []
    },
  })
}

export function TestList() {
  const { data: tests = [], isLoading } = useTests()
  const { data: timetable } = useTimetable()
  const reduced = useReducedMotion() ?? false

  const [subjectId, setSubjectId] = useState<string | null>(null)
  const [filter, setFilter] = useState<'upcoming' | 'past' | 'all'>('upcoming')
  const [search, setSearch] = useState('')

  const subjectMap = useMemo(
    () => Object.fromEntries((timetable?.subjects ?? []).map((s) => [s.id, s])) as Record<string, Subject>,
    [timetable],
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return tests.filter((test) => {
      if (subjectId && test.subject_id !== subjectId) return false
      const days = daysUntil(test.test_date)
      if (filter === 'upcoming' && days < 0) return false
      if (filter === 'past' && days >= 0) return false
      if (q && !test.title.toLowerCase().includes(q) && !subjectMap[test.subject_id]?.name.toLowerCase().includes(q)) return false
      return true
    })
  }, [tests, subjectId, filter, search, subjectMap])

  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-16 rounded-lg bg-secondary animate-pulse" />
        ))}
      </div>
    )
  }

  const filterActive = subjectId !== null || filter !== 'upcoming' || search.length > 0

  return (
    <div className="space-y-3">
      <motion.div
        initial={reduced ? false : { opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="flex flex-wrap items-center gap-2"
      >
        <div className="relative flex-1 min-w-[200px]">
          <Search className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหา..."
            className="bg-secondary border-border placeholder:text-muted-foreground rounded-xl h-11 pl-10"
          />
        </div>
        <select
          value={subjectId ?? ''}
          onChange={(e) => setSubjectId(e.target.value || null)}
          className="bg-secondary border border-border rounded-xl h-11 px-3 text-sm text-foreground cursor-pointer"
        >
          <option value="">ทุกวิชา</option>
          {(timetable?.subjects ?? []).map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as 'upcoming' | 'past' | 'all')}
          className="bg-secondary border border-border rounded-xl h-11 px-3 text-sm text-foreground cursor-pointer"
        >
          <option value="upcoming">กำลังจะมา</option>
          <option value="past">ผ่านไปแล้ว</option>
          <option value="all">ทั้งหมด</option>
        </select>
        {filterActive && (
          <button
            type="button"
            onClick={() => {
              setSubjectId(null)
              setFilter('upcoming')
              setSearch('')
            }}
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <X className="size-3" />
            ล้าง
          </button>
        )}
      </motion.div>

      {filtered.length === 0 ? (
        <div className="text-sm text-muted-foreground py-8 text-center flex flex-col items-center gap-2">
          <Inbox className="size-5 text-muted-foreground/60" />
          ไม่พบการสอบ
        </div>
      ) : (
        <ul className="space-y-2 list-none">
          <AnimatePresence initial={false}>
            {filtered.map((test, i) => (
              <TestRow key={test.id} test={test} subject={subjectMap[test.subject_id]} index={i} reduced={reduced} />
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  )
}

function TestRow({
  test,
  subject,
  index,
  reduced,
}: {
  test: Test
  subject: Subject | undefined
  index: number
  reduced: boolean
}) {
  const [state, formAction, pending] = useActionState(deleteTest, undefined)
  const queryClient = useQueryClient()
  const lastSuccessRef = useRef<unknown>(null)
  const color = subject?.color ?? '#71717a'
  const days = daysUntil(test.test_date)

  useEffect(() => {
    if (!state?.success || lastSuccessRef.current === state) return
    lastSuccessRef.current = state
    queryClient.invalidateQueries({ queryKey: ['tests'] })
  }, [state, queryClient])

  return (
    <motion.li
      layout
      initial={reduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, x: -16, transition: { duration: 0.2 } }}
      transition={{
        delay: Math.min(index, 8) * 0.03,
        duration: 0.25,
        ease: 'easeOut',
      }}
      className="group relative rounded-xl bg-card border border-border p-4 hover:border-foreground/20 hover:bg-white/[0.02] hover:shadow-md hover:shadow-primary/5 transition-all cursor-pointer flex items-center gap-4"
    >
      <span
        className="absolute left-0 top-3 bottom-3 w-1 rounded-r"
        style={{ backgroundColor: color }}
      />

      <div className="flex-1 min-w-0 pl-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className="text-[11px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded-md"
            style={{ backgroundColor: `${color}22`, color }}
          >
            {subject?.name ?? test.subject_id}
          </span>
          <span className="text-xs text-muted-foreground">
            {formatDateLabel(test.test_date)}
          </span>
          {days >= 0 && (
            <span className="text-xs font-medium" style={{ color: days <= 1 ? '#f87171' : days <= 3 ? '#fbbf24' : '#60a5fa' }}>
              {days === 0 ? 'วันนี้' : days === 1 ? 'พรุ่งนี้' : `อีก ${days} วัน`}
            </span>
          )}
          {days < 0 && (
            <span className="text-xs text-muted-foreground">เกิน {Math.abs(days)} วัน</span>
          )}
        </div>
        <p className="mt-1 text-sm font-medium truncate">{test.title}</p>
        {test.description && (
          <p className="text-xs text-muted-foreground truncate">{test.description}</p>
        )}
      </div>

      <div className="shrink-0 flex items-center gap-1 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
        <form action={formAction} className="shrink-0">
          <input type="hidden" name="id" value={test.id} />
          <button
            type="submit"
            disabled={pending}
            title="ลบ"
            aria-label="ลบ"
            className="size-8 rounded-lg flex items-center justify-center text-red-400 hover:bg-red-500/15 transition-colors cursor-pointer disabled:opacity-50"
          >
            <Trash2 className="size-3.5" />
          </button>
        </form>
      </div>
    </motion.li>
  )
}
