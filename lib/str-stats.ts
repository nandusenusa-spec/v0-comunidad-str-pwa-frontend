// ComunidadSTR V2.1 -- Local STR stats & behavior engine
// Simulation layer -- will be replaced by backend when ready

export interface STRStats {
  eventsCreated: number
  eventsJoined: number
  eventsCompleted: number
  lateCancels: number
}

export interface BehaviorProfile {
  sportsInterests: string[]
  weeklyActivity: number
  preferredDays: string[]
  preferredTime: string | null
  lastActive: string | null
}

export interface UserIdentity {
  nickname: string
  city: string
  sports: string[]
  avatarUrl: string | null
}

const STATS_KEY = "str_stats"
const BEHAVIOR_KEY = "str_behavior"
const IDENTITY_KEY = "str_identity"

const defaultStats: STRStats = {
  eventsCreated: 0,
  eventsJoined: 0,
  eventsCompleted: 0,
  lateCancels: 0,
}

const defaultBehavior: BehaviorProfile = {
  sportsInterests: [],
  weeklyActivity: 0,
  preferredDays: [],
  preferredTime: null,
  lastActive: null,
}

const defaultIdentity: UserIdentity = {
  nickname: "",
  city: "",
  sports: [],
  avatarUrl: null,
}

// --- Stats ---

export function getStats(): STRStats {
  if (typeof window === "undefined") return defaultStats
  try {
    const raw = localStorage.getItem(STATS_KEY)
    return raw ? { ...defaultStats, ...JSON.parse(raw) } : defaultStats
  } catch {
    return defaultStats
  }
}

export function updateStats(patch: Partial<STRStats>): STRStats {
  const current = getStats()
  const updated = { ...current, ...patch }
  localStorage.setItem(STATS_KEY, JSON.stringify(updated))
  return updated
}

export function incrementStat(key: keyof STRStats): STRStats {
  const current = getStats()
  const updated = { ...current, [key]: current[key] + 1 }
  localStorage.setItem(STATS_KEY, JSON.stringify(updated))
  return updated
}

// --- STR Score ---

export function calculateSTR(stats: STRStats): number {
  const attendanceWeight = 0.6
  const completionWeight = 0.3
  const cancelPenalty = 5

  const attendanceScore =
    stats.eventsJoined === 0
      ? 60
      : (stats.eventsCompleted / stats.eventsJoined) * 100

  const completionScore = Math.min(stats.eventsCompleted * 5, 30)
  const penalty = stats.lateCancels * cancelPenalty

  const score =
    attendanceScore * attendanceWeight +
    completionScore * completionWeight -
    penalty

  return Math.max(Math.round(score), 0)
}

export function getAttendanceRate(stats: STRStats): number {
  if (stats.eventsJoined === 0) return 100
  return Math.round((stats.eventsCompleted / stats.eventsJoined) * 100)
}

export function getReliabilityLevel(stats: STRStats): {
  label: string
  description: string
  color: "forming" | "low" | "medium" | "high"
} {
  if (stats.eventsCompleted < 3) {
    return {
      label: "En formacion",
      description: "Score en formacion -- completa al menos 3 eventos",
      color: "forming",
    }
  }

  const score = calculateSTR(stats)
  if (score >= 75) {
    return { label: "Alta", description: `Basado en ${stats.eventsCompleted} asistencias verificadas`, color: "high" }
  }
  if (score >= 50) {
    return { label: "Media", description: `Basado en ${stats.eventsCompleted} asistencias verificadas`, color: "medium" }
  }
  return { label: "Baja", description: `Basado en ${stats.eventsCompleted} asistencias verificadas`, color: "low" }
}

// --- Behavior ---

export function getBehavior(): BehaviorProfile {
  if (typeof window === "undefined") return defaultBehavior
  try {
    const raw = localStorage.getItem(BEHAVIOR_KEY)
    return raw ? { ...defaultBehavior, ...JSON.parse(raw) } : defaultBehavior
  } catch {
    return defaultBehavior
  }
}

export function trackActivity(sport?: string): void {
  const b = getBehavior()
  b.weeklyActivity++
  b.lastActive = new Date().toISOString()

  const now = new Date()
  const dayName = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"][now.getDay()]
  if (!b.preferredDays.includes(dayName)) {
    b.preferredDays.push(dayName)
  }

  const hour = now.getHours()
  b.preferredTime = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening"

  if (sport && !b.sportsInterests.includes(sport)) {
    b.sportsInterests.push(sport)
  }

  localStorage.setItem(BEHAVIOR_KEY, JSON.stringify(b))
}

// --- Identity ---

export function getIdentity(): UserIdentity {
  if (typeof window === "undefined") return defaultIdentity
  try {
    const raw = localStorage.getItem(IDENTITY_KEY)
    return raw ? { ...defaultIdentity, ...JSON.parse(raw) } : defaultIdentity
  } catch {
    return defaultIdentity
  }
}

export function saveIdentity(patch: Partial<UserIdentity>): UserIdentity {
  const current = getIdentity()
  const updated = { ...current, ...patch }
  localStorage.setItem(IDENTITY_KEY, JSON.stringify(updated))
  return updated
}

export function isValidNickname(nickname: string): { valid: boolean; error?: string } {
  if (nickname.length < 3) return { valid: false, error: "Minimo 3 caracteres" }
  if (nickname.length > 20) return { valid: false, error: "Maximo 20 caracteres" }
  if (!/^[a-zA-Z0-9_]+$/.test(nickname)) return { valid: false, error: "Solo letras, numeros y _" }
  return { valid: true }
}
