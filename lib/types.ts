export type ActivityMode = "OPEN" | "STRUCTURED"
export type UserRole = "user" | "admin"

export interface Profile {
  id: string
  email: string
  display_name: string | null
  role: UserRole
  created_at: string
}

export interface RecurringSlot {
  day: string
  time: string
}

export type MembershipStatus = "pending" | "approved" | "rejected" | "left"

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
  location_private: string | null
  latitude: number | null
  longitude: number | null
  created_by: string
  created_at: string
}

export interface ActivityMembership {
  id: string
  user_id: string
  activity_id: string
  status: MembershipStatus
  created_at: string
}

export interface PendingRequest {
  user_id: string
  email: string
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
