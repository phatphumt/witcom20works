'use client'

import { PageTransition } from '@/components/ui/page-transition'

export default function AdminLoginTemplate({ children }: { children: React.ReactNode }) {
  return <PageTransition variant="auth">{children}</PageTransition>
}
