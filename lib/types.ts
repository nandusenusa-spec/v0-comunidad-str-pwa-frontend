export type ActivityMode = "OPEN" | "STRUCTURED"
export type UserRole = "user" | "admin"

export interface Profile {
  id: string
  email: string
  role: UserRole
  created_at: string
}

export interface RecurringSlot {
  day: string
  time: string
}

export interface Activity {
  id: string
  title: string
  mode: ActivityMode
  spot_name: string
  starts_at: string
  description: string | null
  capacity: number | null
  is_recurring: boolean
  recurring_days: string[]
  recurring_schedule: RecurringSlot[]
  checkin_code: string
  created_by: string
  created_at: string
}

export interface ActivityMembership {
  id: string
  user_id: string
  activity_id: string
  status: "joined" | "left"
  created_at: string
}

export interface Checkin {
  id: string
  user_id: string
  activity_id: string
  method: string
  created_at: string
}

export interface ActivityWithCheckin extends Activity {
  checkin_date?: string
}

export interface ActivityWithMembership extends Activity {
  membership_date?: string
}
