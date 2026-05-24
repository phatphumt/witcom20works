'use client'

import { useMemo, useState } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import { Search } from 'lucide-react'
import { AuditLog } from '@/lib/types'

const ACTION_CLASSES: Record<string, string> = {
  CREATE: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20',
  UPDATE: 'bg-amber-500/15 text-amber-300 border border-amber-500/20',
  DELETE: 'bg-red-500/15 text-red-400 border border-red-500/20',
}

const ACTIONS: AuditLog['action'][] = ['CREATE', 'UPDATE', 'DELETE']
const ACTION_LABELS: Record<AuditLog['action'], string> = {
  CREATE: 'สร้าง',
  UPDATE: 'แก้ไข',
  DELETE: 'ลบ',
}

export function LogsTable({ entries }: { entries: AuditLog[] }) {
  const [filter, setFilter] = useState<AuditLog['action'] | 'ALL'>('ALL')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return entries.filter((log) => {
      if (filter !== 'ALL' && log.action !== filter) return false
      if (!q) return true
      return (
        log.details.toLowerCase().includes(q) ||
        log.admin_id.toLowerCase().includes(q)
      )
    })
  }, [entries, filter, query])

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหารายละเอียดหรือผู้ดูแล..."
            className="pl-9 h-9 bg-secondary border-border rounded-lg"
          />
        </div>
        <div className="flex items-center gap-1 bg-secondary rounded-lg p-1">
          <button
            type="button"
            onClick={() => setFilter('ALL')}
            className={`px-3 h-7 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              filter === 'ALL'
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            ทั้งหมด
          </button>
          {ACTIONS.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setFilter(a)}
              className={`px-3 h-7 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                filter === a
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {ACTION_LABELS[a]}
            </button>
          ))}
        </div>
        <span className="text-xs text-muted-foreground tabular-nums">
          {filtered.length}/{entries.length}
        </span>
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground py-12 text-center border border-dashed border-border rounded-xl">
          ไม่พบรายการที่ตรงกับตัวกรอง
        </p>
      ) : (
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground">เวลา</TableHead>
                <TableHead className="text-muted-foreground">การดำเนินการ</TableHead>
                <TableHead className="text-muted-foreground">รายละเอียด</TableHead>
                <TableHead className="text-muted-foreground">ผู้ดูแล</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((log) => (
                <TableRow key={log.id} className="border-border hover:bg-secondary/60">
                  <TableCell className="text-muted-foreground text-xs whitespace-nowrap tabular-nums">
                    {new Date(log.timestamp).toLocaleString('th-TH', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                      calendar: 'gregory',
                    })}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`text-[11px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded-md ${
                        ACTION_CLASSES[log.action] ?? 'text-muted-foreground'
                      }`}
                    >
                      {log.action}
                    </span>
                  </TableCell>
                  <TableCell className="text-foreground text-sm">{log.details}</TableCell>
                  <TableCell className="text-muted-foreground text-xs tabular-nums">
                    {log.admin_id}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
