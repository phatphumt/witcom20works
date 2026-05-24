'use client'

import { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { useTimetable } from '@/lib/hooks/useTimetable'
import { useReducedMotion } from '@/lib/hooks/use-reduced-motion'
import { Test, Subject } from '@/lib/types'
import { Bell, ChevronDown } from 'lucide-react'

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

export function TestReminderBanner() {
  const [open, setOpen] = useState(false)
  const { data: tests = [] } = useTests()
  const { data: timetable } = useTimetable()
  const reduced = useReducedMotion() ?? false

  const subjectMap = useMemo(
    () => Object.fromEntries((timetable?.subjects ?? []).map((s) => [s.id, s])) as Record<string, Subject>,
    [timetable],
  )

  const reminders = useMemo(() => {
    return tests
      .map((test) => {
        const days = daysUntil(test.test_date)
        return { test, days, subject: subjectMap[test.subject_id] }
      })
      .filter(({ days }) => days >= 0 && days <= 7)
      .sort((a, b) => a.days - b.days)
  }, [tests, subjectMap])

  if (reminders.length === 0) return null

  const mostUrgent = reminders[0]
  let headerColor: string
  let headerBg: string

  if (mostUrgent.days <= 1) {
    headerColor = '#f87171'
    headerBg = '#7f1d1d'
  } else if (mostUrgent.days <= 3) {
    headerColor = '#fbbf24'
    headerBg = '#78350f'
  } else {
    headerColor = '#60a5fa'
    headerBg = '#1e3a8a'
  }

  return (
    <motion.div
      className="mb-6"
      initial={reduced ? false : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
    >
      <motion.button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full rounded-lg border p-3 flex items-center gap-3 transition-colors hover:opacity-80"
        style={{
          backgroundColor: headerBg,
          borderColor: headerColor,
        }}
      >
        <Bell className="size-4 shrink-0" style={{ color: headerColor }} />
        <span className="flex-1 text-left text-sm font-medium" style={{ color: headerColor }}>
          {reminders.length} การสอบที่กำลังจะมาถึง
        </span>
        <motion.div
          animate={{ rotate: open ? 180 : 0 }}
          transition={reduced ? { duration: 0 } : { duration: 0.2, ease: 'easeOut' }}
        >
          <ChevronDown className="size-4" style={{ color: headerColor }} />
        </motion.div>
      </motion.button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={reduced ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={reduced ? { duration: 0 } : { duration: 0.2, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className="space-y-2 pt-2">
              {reminders.map(({ test, days, subject }, i) => {
                const color = subject?.color ?? '#60a5fa'
                let urgencyColor: string
                let urgencyBg: string
                let label: string

                if (days === 0) {
                  urgencyColor = '#f87171'
                  urgencyBg = '#7f1d1d'
                  label = 'สอบวันนี้!'
                } else if (days === 1) {
                  urgencyColor = '#f87171'
                  urgencyBg = '#7f1d1d'
                  label = 'สอบพรุ่งนี้!'
                } else if (days <= 3) {
                  urgencyColor = '#fbbf24'
                  urgencyBg = '#78350f'
                  label = `สอบในอีก ${days} วัน`
                } else {
                  urgencyColor = '#60a5fa'
                  urgencyBg = '#1e3a8a'
                  label = 'สอบสัปดาห์นี้'
                }

                return (
                  <motion.div
                    key={test.id}
                    layout
                    initial={reduced ? false : { opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8, transition: { duration: 0.2 } }}
                    transition={{
                      delay: i * 0.05,
                      duration: 0.25,
                      ease: 'easeOut',
                    }}
                    className="rounded-lg border p-3 flex items-center gap-3"
                    style={{
                      backgroundColor: urgencyBg,
                      borderColor: urgencyColor,
                    }}
                  >
                    <Bell className="size-4 shrink-0" style={{ color: urgencyColor }} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium" style={{ color: urgencyColor }}>
                        {label}
                      </p>
                      <p className="text-xs text-foreground/70 truncate">
                        <span style={{ color }}>●</span> {subject?.name ?? test.subject_id} · {test.title}
                      </p>
                      <p className="text-xs text-foreground/50 mt-0.5">
                        {new Date(test.test_date).toLocaleDateString('th-TH', {
                          day: 'numeric',
                          month: 'short',
                          calendar: 'gregory',
                        })}
                      </p>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
