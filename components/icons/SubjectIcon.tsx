'use client'

import {
  BookMarked,
  Calculator,
  Beaker,
  Cpu,
  Globe,
  Palette,
  Languages,
  Variable,
  Orbit,
  TestTube2,
  Dna,
  Wifi,
  Database,
  Trophy,
  PenTool,
  Compass,
  DoorOpen,
  Users,
  Presentation,
  Utensils,
  BookOpen,
  type LucideIcon,
} from 'lucide-react'

const ICON_MAP: Record<string, LucideIcon> = {
  'book-marked': BookMarked,
  calculator: Calculator,
  beaker: Beaker,
  cpu: Cpu,
  globe: Globe,
  palette: Palette,
  languages: Languages,
  variable: Variable,
  orbit: Orbit,
  'test-tube-2': TestTube2,
  dna: Dna,
  wifi: Wifi,
  database: Database,
  trophy: Trophy,
  'pen-tool': PenTool,
  compass: Compass,
  'door-open': DoorOpen,
  users: Users,
  presentation: Presentation,
  utensils: Utensils,
}

interface SubjectIconProps {
  name: string
  className?: string
  strokeWidth?: number
}

export function SubjectIcon({ name, className, strokeWidth }: SubjectIconProps) {
  const Icon = ICON_MAP[name] ?? BookOpen
  return <Icon className={className} strokeWidth={strokeWidth} />
}
