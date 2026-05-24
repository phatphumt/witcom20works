'use client'

import { useReducedMotion } from 'framer-motion'

export { useReducedMotion }

export function useMotionDuration(d: number): number {
  const reduced = useReducedMotion()
  return reduced ? 0 : d
}
