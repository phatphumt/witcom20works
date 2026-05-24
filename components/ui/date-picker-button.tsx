'use client'

import { useState } from 'react'
import { CalendarIcon } from 'lucide-react'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover'
import { cn } from '@/lib/utils'

interface DatePickerButtonProps {
  value: Date | undefined
  onChange: (date: Date) => void
  placeholder?: string
  disabled?: (date: Date) => boolean
  invalid?: boolean
  align?: 'start' | 'center' | 'end'
  ariaLabel?: string
}

function formatLabel(date: Date) {
  return date.toLocaleDateString('th-TH', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    calendar: 'gregory',
  })
}

export function DatePickerButton({
  value,
  onChange,
  placeholder = 'เลือกวันที่',
  disabled,
  invalid,
  align = 'start',
  ariaLabel,
}: DatePickerButtonProps) {
  const [open, setOpen] = useState(false)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <button
            type="button"
            aria-label={ariaLabel}
            className={cn(
              'w-full h-11 px-4 inline-flex items-center justify-between gap-2 bg-secondary border rounded-xl text-sm transition-colors cursor-pointer',
              invalid ? 'border-red-500/60' : 'border-border hover:bg-accent',
            )}
          >
            <span className="inline-flex items-center gap-2">
              <CalendarIcon className="size-4 text-muted-foreground" />
              <span className={value ? 'text-foreground' : 'text-muted-foreground'}>
                {value ? formatLabel(value) : placeholder}
              </span>
            </span>
            <span className="text-xs text-muted-foreground">เปลี่ยน</span>
          </button>
        }
      />
      <PopoverContent align={align} className="p-0 bg-popover">
        <Calendar
          mode="single"
          selected={value}
          onSelect={(d) => {
            if (d) {
              onChange(d)
              setOpen(false)
            }
          }}
          disabled={disabled}
          className="text-foreground"
        />
      </PopoverContent>
    </Popover>
  )
}
