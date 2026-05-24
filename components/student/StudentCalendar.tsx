'use client'

import { motion } from 'framer-motion'
import { Calendar } from '@/components/ui/calendar'
import { Assignment, Subject } from '@/lib/types'
import { useReducedMotion } from '@/lib/hooks/use-reduced-motion'

interface StudentCalendarProps {
  assignments: Assignment[]
  subjects: Subject[]
  selected: Date | undefined
  onSelect: (date: Date | undefined) => void
}

export function StudentCalendar({
  assignments,
  subjects,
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

  return (
    <div className="bg-card border border-border rounded-2xl p-3 flex justify-center">
      <Calendar
        mode="single"
        selected={selected}
        onSelect={onSelect}
        className="text-foreground w-full"
        components={{
          DayButton: ({ day, modifiers, ...props }) => {
            const key = day.date.toDateString()
            const colors = dueDateMap[key] ?? []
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
                {colors.length > 0 && (
                  <div className="relative z-10 flex gap-0.5 mt-0.5">
                    {colors.slice(0, 3).map((c, i) => (
                      <motion.span
                        key={i}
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
              </button>
            )
          },
        }}
      />
    </div>
  )
}
