'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MousePointerClick, ChevronDown } from 'lucide-react'
import { useReducedMotion } from '@/lib/hooks/use-reduced-motion'

interface MarkDoneHintProps {
  visible: boolean
}

interface LegendItem {
  dot: string
  tone: string
  label: string
  desc: string
}

const BUCKET_LEGEND: LegendItem[] = [
  {
    dot: 'bg-red-500',
    tone: 'text-red-400',
    label: 'เกินกำหนด',
    desc: 'เลยวันกำหนดส่งแล้วและยังไม่ได้ทำเครื่องหมายว่าเสร็จ',
  },
  {
    dot: 'bg-amber-400',
    tone: 'text-amber-300',
    label: 'วันนี้',
    desc: 'ครบกำหนดวันนี้ ต้องส่งภายในวันนี้',
  },
  {
    dot: 'bg-primary',
    tone: 'text-foreground',
    label: 'สัปดาห์นี้',
    desc: 'ครบกำหนดภายใน 7 วันข้างหน้า',
  },
  {
    dot: 'bg-zinc-500',
    tone: 'text-muted-foreground',
    label: 'ต่อไป',
    desc: 'ครบกำหนดในอนาคตอันไกลกว่านั้น',
  },
  {
    dot: 'bg-emerald-500',
    tone: 'text-emerald-400',
    label: 'เสร็จแล้ว',
    desc: 'ทำเครื่องหมายว่าเสร็จเรียบร้อย',
  },
]

const TOGGLE_LEGEND = [
  {
    sample: (
      <span className="size-4 rounded-full border-2 border-primary/40 bg-transparent" />
    ),
    label: 'ยังไม่เริ่ม',
    desc: 'แตะหนึ่งครั้งเพื่อเปลี่ยนเป็น "กำลังทำ"',
  },
  {
    sample: (
      <span className="size-4 rounded-full border-2 border-amber-400/80 bg-amber-500/15 inline-flex items-center justify-center">
        <span className="size-1.5 rounded-full bg-amber-400" />
      </span>
    ),
    label: 'กำลังทำ',
    desc: 'แตะอีกครั้งเพื่อเปลี่ยนเป็น "เสร็จแล้ว"',
  },
  {
    sample: (
      <span className="size-4 rounded-full bg-emerald-500 border-2 border-emerald-500" />
    ),
    label: 'เสร็จแล้ว',
    desc: 'แตะอีกครั้งหากต้องการย้อนกลับเป็น "ยังไม่เริ่ม"',
  },
]

export function MarkDoneHint({ visible }: MarkDoneHintProps) {
  const reduced = useReducedMotion()
  const [open, setOpen] = useState(false)

  return (
    <AnimatePresence initial={false}>
      {visible && (
        <motion.div
          key="hint-banner"
          initial={reduced ? false : { opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          role="note"
          className="rounded-xl border border-primary/30 bg-primary/10 text-primary"
        >
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="w-full px-4 py-3 flex items-start gap-3 text-left cursor-pointer"
          >
            <span className="size-7 shrink-0 rounded-lg bg-primary/15 border border-primary/25 flex items-center justify-center">
              <MousePointerClick className="size-3.5" />
            </span>
            <div className="min-w-0 flex-1 text-sm leading-snug">
              <p className="font-medium">วิธีทำเครื่องหมายว่าเสร็จ</p>
              <p className="mt-0.5 text-xs text-primary/80">
                แตะวงกลมด้านซ้ายของงานเพื่อเปลี่ยนสถานะ · บนมือถือปัดการ์ดไปทางขวาก็ได้
              </p>
            </div>
            <motion.span
              aria-hidden
              className="shrink-0 self-center text-primary/70"
              animate={{ rotate: open ? 180 : 0 }}
              transition={reduced ? { duration: 0 } : { duration: 0.22, ease: 'easeOut' }}
            >
              <ChevronDown className="size-4" />
            </motion.span>
          </button>

          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                key="legend"
                initial={reduced ? false : { height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-4 pt-1 space-y-4 border-t border-primary/20">
                  <section>
                    <p className="text-[11px] uppercase tracking-wide font-semibold text-primary/70 pt-3">
                      สีของกลุ่มงาน
                    </p>
                    <ul className="mt-2 space-y-2">
                      {BUCKET_LEGEND.map((item) => (
                        <li key={item.label} className="flex items-start gap-2.5">
                          <span
                            className={`mt-1.5 size-2 shrink-0 rounded-full ${item.dot}`}
                          />
                          <div className="min-w-0 text-xs leading-snug">
                            <span className={`font-medium ${item.tone}`}>
                              {item.label}
                            </span>
                            <span className="text-foreground/60"> — {item.desc}</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </section>

                  <section>
                    <p className="text-[11px] uppercase tracking-wide font-semibold text-primary/70">
                      สถานะของวงกลม
                    </p>
                    <ul className="mt-2 space-y-2">
                      {TOGGLE_LEGEND.map((item) => (
                        <li key={item.label} className="flex items-center gap-2.5">
                          <span className="mt-0.5 shrink-0 flex justify-center items-center">{item.sample}</span>
                          <div className="min-w-0 text-xs leading-snug">
                            <span className="font-medium text-foreground">
                              {item.label}
                            </span>
                            <span className="text-foreground/60">: {item.desc}</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </section>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
