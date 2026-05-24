'use client'

import { motion } from 'framer-motion'
import { Calendar } from '@/components/ui/calendar'
import { Assignment, Subject, Test } from '@/lib/types'
import { useReducedMotion } from '@/lib/hooks/use-reduced-motion'

interface StudentCalendarProps {
  assignments: Assignment[]
  subjects: Subject[]
  tests?: Test[]
  selected: Date | undefined
  onSelect: (date: Date | undefined) => void
}

export function StudentCalendar({
  assignments,
  subjects,
  tests = [],
  selected,
  onSelect,
}: StudentCalendarProps) {
  const reduced = useReducedMotion()
  const subjectMap = Object.fromEntries(subjects.map((s) => [s.id, s]))

  const dueDateMap: Record<string, string[]> = {}
  for (const a of assignments) {
    const key = new Date(a.due_date).toDateString()
    if (!dueDateMap[key]) dueDateMap[key] = []
    const color = subjectMap[a.subject_id]?.color
    if (color && !dueDateMap[key].includes(color)) dueDateMap[key].push(color)
  }

  const testDateMap: Record<string, string[]> = {}
  for (const t of tests) {
    const key = new Date(t.test_date).toDateString()
    if (!testDateMap[key]) testDateMap[key] = []
    const color = subjectMap[t.subject_id]?.color
    if (color && !testDateMap[key].includes(color)) testDateMap[key].push(color)
  }

  const selectedKey = selected?.toDateString()
  const selectedTests = selectedKey ? tests.filter((t) => new Date(t.test_date).toDateString() === selectedKey) : []

  return (
    <div className="space-y-3">
      <div className="bg-card border border-border rounded-2xl p-3 flex justify-center">
        <Calendar
          mode="single"
          selected={selected}
          onSelect={onSelect}
          className="text-foreground w-full"
          components={{
            DayButton: ({ day, modifiers, ...props }) => {
              const key = day.date.toDateString()
              const assignmentColors = dueDateMap[key] ?? []
              const testColors = testDateMap[key] ?? []
              const isSelected = modifiers.selected
              const isToday = modifiers.today

              return (
                <button
                  {...props}
                  className={`relative flex flex-col items-center justify-center size-9 rounded-md text-sm transition-colors cursor-pointer
                    ${isSelected ? 'text-primary-foreground font-semibold' : ''}
                    ${isToday && !isSelected ? 'ring-1 ring-primary/60 text-foreground' : ''}
                    ${!isSelected && !isToday ? 'text-foreground hover:bg-secondary' : ''}
                    ${modifiers.outside ? 'opacity-30' : ''}
                  `}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="calendar-day-selected"
                      className="absolute inset-0 rounded-md bg-primary"
                      initial={reduced ? false : { scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 340, damping: 22 }}
                    />
                  )}
                  <span className="relative z-10">{day.date.getDate()}</span>
                  <div className="relative z-10 flex flex-col gap-0.5 mt-0.5">
                    {assignmentColors.length > 0 && (
                      <div className="flex gap-0.5">
                        {assignmentColors.slice(0, 3).map((c, i) => (
                          <motion.span
                            key={`a-${i}`}
                            initial={reduced ? false : { scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{
                              delay: i * 0.05,
                              duration: 0.25,
                              ease: 'easeOut',
                            }}
                            className="size-1 rounded-full"
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    )}
                    {testColors.length > 0 && (
                      <div className="flex gap-0.5">
                        {testColors.slice(0, 3).map((c, i) => (
                          <motion.span
                            key={`t-${i}`}
                            initial={reduced ? false : { scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{
                              delay: (assignmentColors.length + i) * 0.05,
                              duration: 0.25,
                              ease: 'easeOut',
                            }}
                            className="size-1 rounded-sm"
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </button>
              )
            },
          }}
        />
      </div>

      {selectedTests.length > 0 && (
        <motion.div
          initial={reduced ? false : { opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="bg-card border border-border rounded-2xl p-3 space-y-2"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground px-1">
            การสอบในวันนี้
          </p>
          <div className="space-y-2">
            {selectedTests.map((test, i) => {
              const subject = subjectMap[test.subject_id]
              const color = subject?.color ?? '#71717a'
              return (
                <motion.div
                  key={test.id}
                  initial={reduced ? false : { opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    delay: i * 0.05,
                    duration: 0.2,
                    ease: 'easeOut',
                  }}
                  className="rounded-lg border border-border bg-secondary/50 p-2.5 text-xs"
                >
                  <div className="flex items-start gap-2">
                    <span
                      className="size-2 rounded-sm shrink-0 mt-1"
                      style={{ backgroundColor: color }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-foreground truncate">{test.title}</p>
                      <p className="text-muted-foreground truncate">{subject?.name ?? test.subject_id}</p>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </motion.div>
      )}
    </div>
  )
}
