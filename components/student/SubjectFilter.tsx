'use client'

import { motion } from 'framer-motion'
import { Subject } from '@/lib/types'
import { useReducedMotion } from '@/lib/hooks/use-reduced-motion'

interface SubjectFilterProps {
  subjects: Subject[]
  selected: string | null
  onChange: (id: string | null) => void
}

export function SubjectFilter({ subjects, selected, onChange }: SubjectFilterProps) {
  const reduced = useReducedMotion()
  const tap = reduced ? undefined : { scale: 0.94 }
  const hover = reduced ? undefined : { scale: 1.04 }

  return (
    <div className="flex gap-1.5 flex-wrap items-center">
      <motion.button
        type="button"
        onClick={() => onChange(null)}
        whileHover={hover}
        whileTap={tap}
        transition={{ type: 'spring', stiffness: 400, damping: 22 }}
        className={`relative h-9 px-3 rounded-full text-xs font-medium transition-colors cursor-pointer ${
          selected === null
            ? 'bg-foreground text-background'
            : 'bg-secondary text-muted-foreground hover:text-foreground'
        }`}
      >
        {selected === null && !reduced && (
          <motion.span
            layoutId="subject-pill-bg"
            className="absolute inset-0 rounded-full bg-foreground -z-10"
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          />
        )}
        <span className="relative z-10">ทั้งหมด</span>
      </motion.button>
      {subjects.map((s) => {
        const active = selected === s.id
        return (
          <motion.button
            key={s.id}
            type="button"
            onClick={() => onChange(active ? null : s.id)}
            whileHover={hover}
            whileTap={tap}
            transition={{ type: 'spring', stiffness: 400, damping: 22 }}
            className="relative h-9 px-3 rounded-full text-xs font-medium transition-shadow cursor-pointer inline-flex items-center gap-1.5 hover:shadow-lg"
            style={
              active
                ? {
                    backgroundColor: s.color,
                    color: '#0a0a0a',
                    boxShadow: `0 6px 24px -8px ${s.color}aa`,
                  }
                : {
                    backgroundColor: `${s.color}1a`,
                    color: s.color,
                    ['--tw-shadow-color' as string]: `${s.color}55`,
                  }
            }
            aria-pressed={active}
          >
            {active && !reduced && (
              <motion.span
                layoutId="subject-pill-bg"
                className="absolute inset-0 rounded-full -z-10"
                style={{ backgroundColor: s.color }}
                transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              />
            )}
            <span
              className="relative z-10 size-1.5 rounded-full"
              style={{ backgroundColor: active ? '#0a0a0a' : s.color }}
            />
            <span className="relative z-10">{s.name}</span>
          </motion.button>
        )
      })}
    </div>
  )
}
