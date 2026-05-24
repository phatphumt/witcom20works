'use client'

import { useActionState } from 'react'
import { addStudentToRoster, uploadTimetable } from '@/lib/actions/settings'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Upload, UserPlus, AlertCircle, CheckCircle2 } from 'lucide-react'

export function AddStudentForm() {
  const [state, action, pending] = useActionState(addStudentToRoster, undefined)

  return (
    <form action={action} className="space-y-2">
      <div className="flex gap-2 flex-wrap items-end">
        <div className="flex-1 min-w-32">
          <Label htmlFor="student_id" className="text-xs text-muted-foreground mb-1.5 block">
            รหัสนักเรียน
          </Label>
          <Input
            id="student_id"
            name="student_id"
            placeholder="เช่น 45810"
            className="bg-secondary border-border rounded-lg h-10 tabular-nums"
          />
        </div>
        <div className="flex-1 min-w-32">
          <Label htmlFor="name" className="text-xs text-muted-foreground mb-1.5 block">
            ชื่อ <span className="text-muted-foreground/60">(ไม่บังคับ)</span>
          </Label>
          <Input
            id="name"
            name="name"
            placeholder="ชื่อ–นามสกุล"
            className="bg-secondary border-border rounded-lg h-10"
          />
        </div>
        <Button
          type="submit"
          disabled={pending}
          className="h-10 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer"
        >
          <UserPlus className="size-4" />
          {pending ? 'กำลังเพิ่ม...' : 'เพิ่ม'}
        </Button>
      </div>
      {state?.error && (
        <p className="inline-flex items-center gap-1 text-xs text-red-400">
          <AlertCircle className="size-3" />
          {state.error}
        </p>
      )}
      {state?.success && (
        <p className="inline-flex items-center gap-1 text-xs text-emerald-400">
          <CheckCircle2 className="size-3" />
          เพิ่มแล้ว
        </p>
      )}
    </form>
  )
}

export function TimetableUploadForm() {
  const [state, action, pending] = useActionState(uploadTimetable, undefined)

  return (
    <form action={action} className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="timetable" className="text-sm text-foreground/80">
          อัปโหลดไฟล์ตารางเรียน
        </Label>
        <p className="text-xs text-muted-foreground">
          เลือกไฟล์ <code className="font-mono bg-secondary px-1 rounded">timetable.json</code>{' '}
          ในรูปแบบที่กำหนด
        </p>
        <Input
          id="timetable"
          name="timetable"
          type="file"
          accept=".json,application/json"
          className="bg-secondary border-border rounded-lg file:mr-3 file:py-1 file:px-2 file:rounded file:border-0 file:bg-primary/20 file:text-primary file:text-xs file:font-medium hover:file:bg-primary/30 cursor-pointer"
        />
      </div>
      <Button
        type="submit"
        disabled={pending}
        className="h-10 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer"
      >
        <Upload className="size-4" />
        {pending ? 'กำลังอัปโหลด...' : 'อัปโหลด'}
      </Button>
      {state?.error && (
        <p className="inline-flex items-center gap-1 text-xs text-red-400">
          <AlertCircle className="size-3" />
          {state.error}
        </p>
      )}
      {state?.success && (
        <p className="inline-flex items-center gap-1 text-xs text-emerald-400">
          <CheckCircle2 className="size-3" />
          อัปโหลดตารางเรียนสำเร็จ
        </p>
      )}
    </form>
  )
}
