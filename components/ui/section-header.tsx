'use client'

import { motion } from 'framer-motion'
import { useReducedMotion } from '@/lib/hooks/use-reduced-motion'
import { cn } from '@/lib/utils'

interface SectionHeaderProps {
  icon?: React.ReactNode
  title: string
  action?: React.ReactNode
  className?: string
}

export function SectionHeader({ icon, title, action, className }: SectionHeaderProps) {
  const reduced = useReducedMotion()
  return (
    <motion.header
      initial={reduced ? false : { opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={cn('flex items-center gap-2', className)}
    >
      {icon && <span className="text-muted-foreground inline-flex">{icon}</span>}
      <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
      {action && <span className="ml-auto">{action}</span>}
    </motion.header>
  )
}
