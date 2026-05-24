'use client'

import { useEffect, useRef } from 'react'
import { motion, useAnimationControls, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useReducedMotion } from '@/lib/hooks/use-reduced-motion'

interface AnimatedNumberProps {
  value: number
  format?: (n: number) => string
  duration?: number
  className?: string
  suffix?: string
  prefix?: string
  flashOnChange?: boolean
}

const defaultFormat = (n: number) => Math.round(n).toLocaleString()

export function AnimatedNumber({
  value,
  format = defaultFormat,
  className,
  suffix = '',
  prefix = '',
  flashOnChange = true,
}: AnimatedNumberProps) {
  const reduced = useReducedMotion()
  const motionValue = useMotionValue(0)
  const spring = useSpring(motionValue, { stiffness: 90, damping: 20, mass: 0.5 })
  const display = useTransform(spring, (latest) => `${prefix}${format(latest)}${suffix}`)
  const controls = useAnimationControls()
  const firstRender = useRef(true)

  useEffect(() => {
    if (reduced) {
      motionValue.jump(value)
    } else {
      motionValue.set(value)
    }
  }, [value, reduced, motionValue])

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    if (!flashOnChange || reduced) return
    controls.start({
      scale: [1, 1.18, 1],
      transition: { duration: 0.45, ease: 'easeOut' },
    })
  }, [value, controls, flashOnChange, reduced])

  if (reduced) {
    return (
      <span className={className}>
        {prefix}
        {format(value)}
        {suffix}
      </span>
    )
  }

  return (
    <motion.span
      className={className}
      animate={controls}
      style={{ display: 'inline-block' }}
    >
      {display}
    </motion.span>
  )
}
