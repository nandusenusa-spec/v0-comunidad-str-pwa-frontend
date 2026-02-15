export const DEFAULT_EVENT_DURATION_MIN = 60
export const GRACE_AFTER_END_MIN = 20

export type EventState = "UPCOMING" | "LIVE" | "GRACE" | "ARCHIVED"

export function getEventState(starts_at: string): EventState {
  const start = new Date(starts_at).getTime()
  const end = start + DEFAULT_EVENT_DURATION_MIN * 60 * 1000
  const graceEnd = end + GRACE_AFTER_END_MIN * 60 * 1000
  const now = Date.now()

  if (now < start) return "UPCOMING"
  if (now <= end) return "LIVE"
  if (now <= graceEnd) return "GRACE"
  return "ARCHIVED"
}

export function isEventVisible(starts_at: string): boolean {
  return getEventState(starts_at) !== "ARCHIVED"
}
