'use client'

import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

import { useQueryClient } from '@tanstack/react-query'
import {
  Pencil,
  Trash2,
  ChevronRight,
  Search,
  X,
  AlertTriangle,
  ArrowUpDown,
  Inbox,
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { useTimetable } from '@/lib/hooks/useTimetable'
import { useReducedMotion } from '@/lib/hooks/use-reduced-motion'
import { Assignment, StudentProgress, Subject, Timetable } from '@/lib/types'
import { useProgressData } from './ProgressOverview'
import { AssignmentDetailDialog } from './AssignmentDetailDialog'

type Status = 'all' | 'upcoming' | 'overdue' | 'completed'

const STATUS_LABELS: Record<Status, string> = {
  all: 'ทั้งหมด',
  upcoming: 'กำลังจะถึง',
  overdue: 'เกินกำหนด',
  completed: 'เสร็จแล้ว',
}

function startOfDay(d: Date) {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

function getAcademicWeek(assignedDate: string, timetable: Timetable | undefined) {
  if (!timetable?.term_config?.start_date) return null
  const start = startOfDay(new Date(timetable.term_config.start_date))
  const target = startOfDay(new Date(assignedDate))
  const diff = (target.getTime() - start.getTime()) / 86_400_000
  if (diff < 0) return null
  return Math.floor(diff / 7) + 1
}

function formatDateLabel(s: string) {
  return new Date(s).toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    calendar: 'gregory',
  })
}

function relativeDue(dateStr: string) {
  const today = startOfDay(new Date())
  const due = startOfDay(new Date(dateStr))
  const diff = Math.round((due.getTime() - today.getTime()) / 86_400_000)
  if (diff === 0) return 'วันนี้'
  if (diff === 1) return 'พรุ่งนี้'
  if (diff < 0) return `เกิน ${Math.abs(diff)} วัน`
  return `อีก ${diff} วัน`
}

interface RowMeta {
  assignment: Assignment
  subject: Subject | undefined
  done: number
  total: number
  week: number | null
  isOverdue: boolean
  isCompleted: boolean
}

export function AdminAssignmentsList() {
  const { data, isLoading } = useProgressData()
  const { data: timetable } = useTimetable()
  const reduced = useReducedMotion() ?? false
  const queryClient = useQueryClient()

  const [subjectId, setSubjectId] = useState<string | null>(null)
  const [week, setWeek] = useState<number | null>(null)
  const [status, setStatus] = useState<Status>('all')
  const [search, setSearch] = useState('')
  const [sortDesc, setSortDesc] = useState(false)
  const [openId, setOpenId] = useState<string | null>(null)
  const [openMode, setOpenMode] = useState<'view' | 'edit' | 'delete-confirm'>('view')

  const subjects = timetable?.subjects ?? []
  const subjectMap = useMemo(
    () => Object.fromEntries(subjects.map((s) => [s.id, s])) as Record<string, Subject>,
    [subjects],
  )

  const rows = useMemo<RowMeta[]>(() => {
    if (!data) return []
    const today = startOfDay(new Date())
    const progressByAssignment = new Map<string, StudentProgress[]>()
    for (const p of data.progress) {
      const list = progressByAssignment.get(p.assignment_id) ?? []
      list.push(p)
      progressByAssignment.set(p.assignment_id, list)
    }
    const totalStudents = data.studentIds.length

    return data.assignments.map((a) => {
      const ps = progressByAssignment.get(a.id) ?? []
      const done = ps.filter((p) => p.status === 'done').length
      const due = startOfDay(new Date(a.due_date))
      const isCompleted = totalStudents > 0 && done === totalStudents
      const isOverdue = !isCompleted && due < today
      return {
        assignment: a,
        subject: subjectMap[a.subject_id],
        done,
        total: totalStudents,
        week: getAcademicWeek(a.assigned_date, timetable),
        isOverdue,
        isCompleted,
      }
    })
  }, [data, subjectMap, timetable])

  const usedSubjects = useMemo(
    () => subjects.filter((s) => rows.some((r) => r.assignment.subject_id === s.id)),
    [subjects, rows],
  )

  const usedWeeks = useMemo(() => {
    const set = new Set<number>()
    for (const r of rows) if (r.week != null) set.add(r.week)
    return [...set].sort((a, b) => a - b)
  }, [rows])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return rows.filter((r) => {
      if (subjectId && r.assignment.subject_id !== subjectId) return false
      if (week != null && r.week !== week) return false
      if (status === 'overdue' && !r.isOverdue) return false
      if (status === 'completed' && !r.isCompleted) return false
      if (status === 'upcoming' && (r.isOverdue || r.isCompleted)) return false
      if (
        q &&
        !r.assignment.title.toLowerCase().includes(q) &&
        !r.subject?.name.toLowerCase().includes(q) &&
        !r.assignment.subject_id.toLowerCase().includes(q)
      )
        return false
      return true
    })
  }, [rows, subjectId, week, status, search])

  const sorted = useMemo(() => {
    const copy = [...filtered]
    copy.sort((a, b) => {
      const da = new Date(a.assignment.due_date).getTime()
      const db = new Date(b.assignment.due_date).getTime()
      return sortDesc ? db - da : da - db
    })
    return copy
  }, [filtered, sortDesc])

  const filterActive =
    subjectId !== null || week !== null || status !== 'all' || search.length > 0

  const clearFilters = () => {
    setSubjectId(null)
    setWeek(null)
    setStatus('all')
    setSearch('')
  }

  const opened = sorted.find((r) => r.assignment.id === openId)

  const handleClose = () => {
    setOpenId(null)
    setOpenMode('view')
  }

  const handleMutated = () => {
    queryClient.invalidateQueries({ queryKey: ['progress-overview'] })
    queryClient.invalidateQueries({ queryKey: ['assignments'] })
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-20 rounded-xl bg-card border border-border animate-pulse"
          />
        ))}
      </div>
    )
  }

  if (rows.length === 0) {
    return (
      <div className="text-sm text-muted-foreground py-12 text-center border border-dashed border-border rounded-2xl flex flex-col items-center gap-2">
        <Inbox className="size-6 text-muted-foreground/60" />
        ยังไม่มีงานที่มอบหมาย
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <div className="relative">
          <Search className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหางาน หรือวิชา..."
            className="bg-secondary border-border placeholder:text-muted-foreground rounded-xl h-11 pl-10"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <FilterPill
            active={status === 'all'}
            onClick={() => setStatus('all')}
            reduced={reduced}
          >
            {STATUS_LABELS.all}
          </FilterPill>
          <FilterPill
            active={status === 'upcoming'}
            onClick={() => setStatus('upcoming')}
            reduced={reduced}
          >
            {STATUS_LABELS.upcoming}
          </FilterPill>
          <FilterPill
            active={status === 'overdue'}
            onClick={() => setStatus('overdue')}
            tone="red"
            reduced={reduced}
          >
            {STATUS_LABELS.overdue}
          </FilterPill>
          <FilterPill
            active={status === 'completed'}
            onClick={() => setStatus('completed')}
            tone="emerald"
            reduced={reduced}
          >
            {STATUS_LABELS.completed}
          </FilterPill>

          <span className="mx-1 h-5 w-px bg-border" />

          <button
            type="button"
            onClick={() => setSortDesc((v) => !v)}
            className="inline-flex items-center gap-1 h-9 px-3 rounded-full text-xs font-medium bg-secondary text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            title={sortDesc ? 'ใหม่ที่สุดก่อน' : 'เก่าที่สุดก่อน'}
          >
            <ArrowUpDown className="size-3" />
            {sortDesc ? 'ใหม่ → เก่า' : 'เก่า → ใหม่'}
          </button>

          {filterActive && (
            <button
              type="button"
              onClick={clearFilters}
              className="ml-auto inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              <X className="size-3" />
              ล้างตัวกรอง
            </button>
          )}
        </div>

        {usedSubjects.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] uppercase tracking-wide text-muted-foreground font-medium pr-1">
              วิชา
            </span>
            <FilterPill
              active={subjectId === null}
              onClick={() => setSubjectId(null)}
              reduced={reduced}
            >
              ทั้งหมด
            </FilterPill>
            {usedSubjects.map((s) => (
              <FilterPill
                key={s.id}
                active={subjectId === s.id}
                onClick={() => setSubjectId(subjectId === s.id ? null : s.id)}
                color={s.color}
                reduced={reduced}
              >
                <span
                  className="size-1.5 rounded-full"
                  style={{ backgroundColor: subjectId === s.id ? '#0a0a0a' : s.color }}
                />
                {s.name}
              </FilterPill>
            ))}
          </div>
        )}

        {usedWeeks.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] uppercase tracking-wide text-muted-foreground font-medium pr-1">
              สัปดาห์
            </span>
            <FilterPill
              active={week === null}
              onClick={() => setWeek(null)}
              reduced={reduced}
            >
              ทั้งหมด
            </FilterPill>
            {usedWeeks.map((w) => (
              <FilterPill
                key={w}
                active={week === w}
                onClick={() => setWeek(week === w ? null : w)}
                reduced={reduced}
              >
                W{w}
              </FilterPill>
            ))}
          </div>
        )}
      </div>

      {sorted.length === 0 ? (
        <div className="text-sm text-muted-foreground py-12 text-center border border-dashed border-border rounded-2xl">
          ไม่พบงานที่ตรงกับตัวกรอง
          {filterActive && (
            <button
              type="button"
              onClick={clearFilters}
              className="block mx-auto mt-3 text-xs text-primary hover:underline cursor-pointer"
            >
              ล้างตัวกรอง
            </button>
          )}
        </div>
      ) : (
        <ul className="space-y-2 list-none">
          <AnimatePresence initial={false}>
            {sorted.map((row, i) => (
              <motion.li
                key={row.assignment.id}
                layout
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={
                  reduced
                    ? { opacity: 0 }
                    : { opacity: 0, x: -16, transition: { duration: 0.2 } }
                }
                transition={{
                  delay: Math.min(i, 8) * 0.03,
                  duration: 0.25,
                  ease: 'easeOut',
                }}
              >
                <AssignmentRow
                  row={row}
                  onView={() => {
                    setOpenId(row.assignment.id)
                    setOpenMode('view')
                  }}
                  onEdit={() => {
                    setOpenId(row.assignment.id)
                    setOpenMode('edit')
                  }}
                  onDelete={() => {
                    setOpenId(row.assignment.id)
                    setOpenMode('delete-confirm')
                  }}
                />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}

      <AssignmentDetailDialog
        open={openId !== null && !!opened}
        assignment={opened?.assignment}
        subject={opened?.subject}
        done={opened?.done ?? 0}
        total={opened?.total ?? 0}
        week={opened?.week ?? null}
        initialMode={openMode}
        onClose={handleClose}
        onMutated={handleMutated}
      />
    </div>
  )
}

function FilterPill({
  active,
  onClick,
  reduced,
  color,
  tone,
  children,
}: {
  active: boolean
  onClick: () => void
  reduced: boolean
  color?: string
  tone?: 'red' | 'emerald'
  children: React.ReactNode
}) {
  const baseColor = color ?? (tone === 'red' ? '#f87171' : tone === 'emerald' ? '#34d399' : undefined)
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={reduced ? undefined : { scale: 1.04 }}
      whileTap={reduced ? undefined : { scale: 0.94 }}
      transition={{ type: 'spring', stiffness: 400, damping: 22 }}
      className="relative h-9 px-3 rounded-full text-xs font-medium cursor-pointer inline-flex items-center gap-1.5"
      style={{
        backgroundColor: active
          ? 'transparent'
          : baseColor
          ? `${baseColor}1a`
          : 'var(--secondary)',
        color: active
          ? baseColor
            ? '#0a0a0a'
            : 'var(--background)'
          : baseColor ?? 'var(--muted-foreground)',
        transition: 'color 0.18s ease-out',
      }}
      aria-pressed={active}
    >
      <motion.span
        aria-hidden
        className="absolute inset-0 rounded-full"
        style={{ backgroundColor: baseColor ?? 'var(--foreground)' }}
        initial={false}
        animate={{ opacity: active ? 1 : 0 }}
        transition={reduced ? { duration: 0 } : { duration: 0.18, ease: 'easeOut' }}
      />
      <span className="relative z-10 inline-flex items-center gap-1.5">{children}</span>
    </motion.button>
  )
}

function AssignmentRow({
  row,
  onView,
  onEdit,
  onDelete,
}: {
  row: RowMeta
  onView: () => void
  onEdit: () => void
  onDelete: () => void
}) {
  const { assignment: a, subject, done, total, week, isOverdue, isCompleted } = row
  const color = subject?.color ?? '#71717a'
  const donePct = total > 0 ? (done / total) * 100 : 0

  return (
    <div
      onClick={onView}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onView()
        }
      }}
      className="group relative rounded-xl bg-card border border-border p-4 hover:border-foreground/20 hover:bg-white/[0.02] hover:shadow-md hover:shadow-primary/5 transition-all cursor-pointer flex items-center gap-4"
    >
      <span
        className="absolute left-0 top-3 bottom-3 w-1 rounded-r"
        style={{ backgroundColor: color }}
      />

      <div className="flex-1 min-w-0 pl-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className="text-[11px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded-md"
            style={{ backgroundColor: `${color}22`, color }}
          >
            {subject?.name ?? a.subject_id}
          </span>
          <span className="text-xs text-muted-foreground">คาบ {a.assigned_period}</span>
          {week != null && (
            <span className="text-xs text-muted-foreground">· W{week}</span>
          )}
          {isOverdue && (
            <span className="inline-flex items-center gap-1 text-xs text-red-400 font-medium">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75 motion-safe:animate-ping" />
                <span className="relative inline-flex size-1.5 rounded-full bg-red-500" />
              </span>
              เกินกำหนด
            </span>
          )}
          {isCompleted && (
            <span className="inline-flex items-center gap-1 text-xs text-emerald-400 font-medium">
              เสร็จครบ
            </span>
          )}
        </div>
        <p className="mt-1 text-sm font-medium truncate">{a.title}</p>
        <div className="mt-2 flex items-center gap-3">
          <div className="flex h-1.5 flex-1 max-w-xs overflow-hidden rounded-full bg-zinc-800/60">
            {donePct > 0 && (
              <span
                className="bg-emerald-500 block h-full"
                style={{ width: `${donePct}%` }}
              />
            )}
          </div>
          <span className="text-xs text-muted-foreground tabular-nums shrink-0">
            {done}/{total}
          </span>
          <span className="text-xs text-muted-foreground shrink-0">
            กำหนดส่ง {formatDateLabel(a.due_date)} · {relativeDue(a.due_date)}
          </span>
        </div>
      </div>

      <div className="shrink-0 flex items-center gap-1 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
        <RowAction
          label="แก้ไข"
          onClick={(e) => {
            e.stopPropagation()
            onEdit()
          }}
        >
          <Pencil className="size-3.5" />
        </RowAction>
        <RowAction
          label="ลบ"
          tone="danger"
          onClick={(e) => {
            e.stopPropagation()
            onDelete()
          }}
        >
          <Trash2 className="size-3.5" />
        </RowAction>
      </div>

      <ChevronRight className="size-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-0.5 transition-all shrink-0" />
    </div>
  )
}

function RowAction({
  label,
  onClick,
  children,
  tone,
}: {
  label: string
  onClick: (e: React.MouseEvent) => void
  children: React.ReactNode
  tone?: 'danger'
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`size-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
        tone === 'danger'
          ? 'text-red-400 hover:bg-red-500/15'
          : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
      }`}
    >
      {children}
    </button>
  )
}
