'use client'

import { useActionState } from 'react'
import { adminLogin } from '@/lib/actions/auth'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { ShieldCheck, AlertCircle } from 'lucide-react'
import Link from 'next/link'

export default function AdminLoginPage() {
  const [state, action, pending] = useActionState(adminLogin, undefined)

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            'radial-gradient(60% 50% at 50% 0%, oklch(0.68 0.18 268 / 0.3), transparent 70%)',
        }}
      />

      <div className="relative w-full max-w-sm">
        <div className="bg-card border border-border rounded-2xl p-8 shadow-2xl space-y-6">
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="size-12 rounded-2xl bg-primary/15 border border-primary/30 flex items-center justify-center">
              <ShieldCheck className="size-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">เข้าสู่ระบบผู้ดูแล</h1>
              <p className="text-sm text-muted-foreground mt-1">
                กรอกรหัสผู้ดูแลเพื่อเข้าสู่ระบบ
              </p>
            </div>
          </div>

          <form action={action} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="code" className="text-foreground/80 text-sm">
                รหัสผู้ดูแล
              </Label>
              <Input
                id="code"
                name="code"
                type="password"
                placeholder="••••••••"
                autoComplete="current-password"
                className="bg-secondary border-border placeholder:text-muted-foreground/60 rounded-xl h-11"
              />
            </div>

            {state?.error && (
              <p className="inline-flex items-center gap-1 text-sm text-red-400">
                <AlertCircle className="size-4" />
                {state.error}
              </p>
            )}

            <Button
              type="submit"
              disabled={pending}
              className="w-full h-11 rounded-xl font-medium bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-60 cursor-pointer"
            >
              {pending ? 'กำลังตรวจสอบ...' : 'เข้าสู่ระบบ'}
            </Button>

            <Link
              href="/login"
              className="block text-center text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              ← เข้าสู่ระบบในฐานะนักเรียน
            </Link>
          </form>
        </div>
      </div>
    </div>
  )
}
