export interface Assignment {
  id: string
  subject_id: string
  title: string
  description?: string
  assigned_date: string
  assigned_period: number
  due_date: string
  created_by: string
  created_at: string
}

export interface StudentProgress {
  assignment_id: string
  student_id: string
  status: 'todo' | 'in_progress' | 'done'
  updated_at: string
}

export interface AuditLog {
  id: string
  admin_id: string
  action: 'CREATE' | 'UPDATE' | 'DELETE'
  details: string
  timestamp: string
}

export interface Subject {
  id: string
  name: string
  color: string
  icon: string
}

export interface Timetable {
  term_config: {
    start_date: string
  }
  subjects: Subject[]
  schedule: {
    [day: string]: {
      period: number
      subject_id: string
      room: string
    }[]
  }
}

export interface Test {
  id: string
  subject_id: string
  title: string
  description?: string
  test_date: string
  created_by: string
  created_at: string
}

export interface Session {
  student_id: string
  is_admin: boolean
}
