'use client'

import { PageTransition } from '@/components/ui/page-transition'

export default function TimetableTemplate({
  children,
}: {
  children: React.ReactNode
}) {
  return <PageTransition variant="default">{children}</PageTransition>
}
