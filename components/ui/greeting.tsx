'use client'

import { motion } from 'framer-motion'
import { Sun, Sunrise, Sunset, Moon, Sparkles } from 'lucide-react'
import { useReducedMotion } from '@/lib/hooks/use-reduced-motion'

interface GreetingProps {
  name: string
  role?: 'student' | 'admin'
  subtitle?: string
}

function pickGreeting(hour: number, role: 'student' | 'admin') {
  if (hour < 5) {
    return {
      hello: 'ดึกแล้ว',
      tail: role === 'admin' ? 'ขอบคุณที่ดูแลชั้นเรียน' : 'อย่าลืมพักผ่อนนะ',
      icon: Moon,
      tone: 'text-indigo-300',
      bg: 'from-indigo-500/15 to-purple-500/5',
    }
  }
  if (hour < 11) {
    return {
      hello: 'อรุณสวัสดิ์',
      tail: role === 'admin' ? 'พร้อมเริ่มวันใหม่' : 'เริ่มวันนี้ให้ดี',
      icon: Sunrise,
      tone: 'text-amber-300',
      bg: 'from-amber-500/15 to-orange-500/5',
    }
  }
  if (hour < 13) {
    return {
      hello: 'สวัสดีตอนเที่ยง',
      tail: role === 'admin' ? 'พักทานข้าวก่อนนะ' : 'พักทานข้าวก่อนนะ',
      icon: Sun,
      tone: 'text-yellow-300',
      bg: 'from-yellow-500/15 to-amber-500/5',
    }
  }
  if (hour < 17) {
    return {
      hello: 'สวัสดีตอนบ่าย',
      tail: role === 'admin' ? 'ขอให้ทำงานราบรื่น' : 'สู้ ๆ นะ',
      icon: Sun,
      tone: 'text-amber-300',
      bg: 'from-amber-500/10 to-rose-500/5',
    }
  }
  if (hour < 20) {
    return {
      hello: 'สวัสดีตอนเย็น',
      tail: role === 'admin' ? 'ขอบคุณที่ดูแลตลอดวัน' : 'ใกล้ปิดวันแล้ว',
      icon: Sunset,
      tone: 'text-rose-300',
      bg: 'from-rose-500/15 to-purple-500/5',
    }
  }
  return {
    hello: 'สวัสดียามค่ำ',
    tail: role === 'admin' ? 'พักผ่อนได้แล้ว' : 'อย่าลืมจัดการงานก่อนนอน',
    icon: Moon,
    tone: 'text-indigo-300',
    bg: 'from-indigo-500/15 to-blue-500/5',
  }
}

export function Greeting({ name, role = 'student', subtitle }: GreetingProps) {
  const reduced = useReducedMotion()
  const hour = new Date().getHours()
  const g = pickGreeting(hour, role)
  const Icon = g.icon

  const today = new Date().toLocaleDateString('th-TH', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    calendar: 'gregory',
  })

  return (
    <motion.section
      initial={reduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className={`relative overflow-hidden rounded-2xl border border-border bg-card p-5 sm:p-6 bg-gradient-to-br ${g.bg}`}
    >
      <motion.span
        aria-hidden
        initial={reduced ? false : { rotate: -10, scale: 0.6, opacity: 0 }}
        animate={{ rotate: 0, scale: 1, opacity: 1 }}
        transition={{ delay: 0.1, type: 'spring', stiffness: 260, damping: 18 }}
        className={`absolute -top-6 -right-6 size-32 rounded-full bg-gradient-to-br ${g.bg} blur-2xl pointer-events-none`}
      />

      <div className="relative flex items-start gap-3">
        <span
          className={`size-10 shrink-0 rounded-xl bg-background/40 border border-border/60 flex items-center justify-center ${g.tone}`}
        >
          <Icon className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wide text-muted-foreground font-medium">
            <Sparkles className="size-3" />
            {today}
          </p>
          <h1 className="mt-1 text-xl sm:text-2xl font-semibold tracking-tight">
            {g.hello}, <span className={g.tone}>{name}</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {subtitle ?? g.tail}
          </p>
        </div>
      </div>
    </motion.section>
  )
}
