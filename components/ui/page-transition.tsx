'use client'

import { motion } from 'framer-motion'
import { useReducedMotion } from '@/lib/hooks/use-reduced-motion'

interface PageTransitionProps {
  children: React.ReactNode
  variant?: 'default' | 'admin' | 'auth'
}

export function PageTransition({ children, variant = 'default' }: PageTransitionProps) {
  const reduced = useReducedMotion()

  if (reduced) return <>{children}</>

  const config =
    variant === 'admin'
      ? { y: 10, duration: 0.35 }
      : variant === 'auth'
      ? { y: 0, duration: 0.2 }
      : { y: 6, duration: 0.25 }

  return (
    <motion.div
      initial={{ opacity: 0, y: config.y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: config.duration, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}
