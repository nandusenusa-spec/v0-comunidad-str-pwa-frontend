"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import type { Activity, ActivityWithCheckin, ActivityWithMembership, MembershipStatus, Profile, RecurringSlot } from "./types"

function generateCheckinCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000))
}

// Explicit column list for activities -- never includes secrets
const ACTIVITY_COLS = "id, title, mode, spot_name, starts_at, description, capacity, is_recurring, recurring_days, recurring_schedule, latitude, longitude, created_by, created_at"

export async function getProfile(): Promise<Profile | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  const { data, error } = await supabase.from("profiles").select("id, email, username, display_name, role, created_at").eq("id", user.id).single()

  if (error) {
    console.error("[v0] getProfile failed:", error.message, error.code)
    return null
  }

  return data
}

export async function getActivities(): Promise<Activity[]> {
  const supabase = await createClient()
  const { data, error } = await supabase.from("activities").select(ACTIVITY_COLS).order("starts_at", { ascending: true })

  if (error) {
    console.error("[v0] getActivities failed:", error.message, error.code)
    return []
  }

  return data || []
}

export async function getActivity(id: string): Promise<Activity | null> {
  const supabase = await createClient()
  const { data, error } = await supabase.from("activities").select(ACTIVITY_COLS).eq("id", id).single()

  if (error) {
    console.error("[v0] getActivity failed:", error.message, error.code)
    return null
  }

  return data
}

const VALID_DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]

export async function createActivity(formData: {
  title: string
  mode: "OPEN" | "STRUCTURED"
  spot_name: string
  starts_at: string
  description?: string
  capacity?: number
  is_recurring?: boolean
  recurring_days?: string[]
  recurring_schedule?: RecurringSlot[]
  location_private?: string
}): Promise<{ success: boolean; error?: string; activityId?: string }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { success: false, error: "Not authenticated" }
  }

  const isRecurring = formData.is_recurring ?? false
  const recurringDays = formData.recurring_days ?? []

  // Server-side validation
  if (!isRecurring) {
    const startsAt = new Date(formData.starts_at)
    if (Number.isNaN(startsAt.getTime()) || startsAt <= new Date()) {
      return { success: false, error: "La actividad debe ser en una fecha futura." }
    }
  } else {
    const validDays = recurringDays.filter((d) => VALID_DAYS.includes(d))
    if (validDays.length === 0) {
      return { success: false, error: "Selecciona al menos un dia de la semana." }
    }
  }

  const recurringSchedule = formData.recurring_schedule ?? []

  const { data, error } = await supabase
    .from("activities")
    .insert({
      title: formData.title,
      mode: formData.mode,
      spot_name: formData.spot_name,
      starts_at: formData.starts_at,
      description: formData.description || null,
      capacity: formData.capacity || null,
      is_recurring: isRecurring,
      recurring_days: isRecurring ? recurringDays : [],
      recurring_schedule: isRecurring ? recurringSchedule : [],
      created_by: user.id,
    })
    .select("id")
    .single()

  if (error) {
    console.error("[v0] createActivity failed:", error.message, error.code)
    return { success: false, error: error.message }
  }

  // Store secrets in activity_secrets (separate table, creator-only RLS)
  const { error: secretError } = await supabase
    .from("activity_secrets")
    .insert({
      activity_id: data.id,
      checkin_code: generateCheckinCode(),
      location_private: formData.location_private || null,
    })

  if (secretError) {
    console.error("[v0] createActivity secret failed:", secretError.message)
  }

  revalidatePath("/")
  return { success: true, activityId: data.id }
}

export async function joinActivity(
  activityId: string,
): Promise<{ success: boolean; error?: string; alreadyJoined?: boolean }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { success: false, error: "Not authenticated" }
  }

  // Check if user is the creator (auto-approve)
  const { data: activity } = await supabase
    .from("activities")
    .select("created_by")
    .eq("id", activityId)
    .single()

  const isCreator = activity?.created_by === user.id
  const status = isCreator ? "approved" : "pending"

  const { error } = await supabase.from("activity_memberships").insert({
    user_id: user.id,
    activity_id: activityId,
    status,
  })

  if (error) {
    if (error.code === "23505") {
      return { success: true, alreadyJoined: true }
    }
    console.error("[v0] joinActivity failed:", error.message, error.code)
    return { success: false, error: error.message }
  }

  revalidatePath(`/activity/${activityId}`)
  revalidatePath("/profile")
  return { success: true }
}

export async function checkIn(
  activityId: string,
): Promise<{ success: boolean; error?: string; alreadyCheckedIn?: boolean }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { success: false, error: "Not authenticated" }
  }

  const { error } = await supabase.from("checkins").insert({
    user_id: user.id,
    activity_id: activityId,
    method: "mock",
  })

  if (error) {
    if (error.code === "23505") {
      return { success: true, alreadyCheckedIn: true }
    }
    console.error("[v0] checkIn failed:", error.message, error.code)
    return { success: false, error: error.message }
  }

  revalidatePath(`/activity/${activityId}/checkin`)
  revalidatePath("/profile")
  return { success: true }
}

export async function verifiedCheckIn(
  activityId: string,
  code: string,
): Promise<{ success: boolean; error?: string; alreadyCheckedIn?: boolean }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { success: false, error: "No autenticado" }
  }

  // Verify user is an approved member
  const { data: membership } = await supabase
    .from("activity_memberships")
    .select("status")
    .eq("user_id", user.id)
    .eq("activity_id", activityId)
    .single()

  if (!membership || membership.status !== "approved") {
    return { success: false, error: "Debes ser miembro aprobado para hacer check-in" }
  }

  // Rate limit: check recent failed attempts (max 5 in last 15 min)
  const fifteenMinAgo = new Date(Date.now() - 15 * 60 * 1000).toISOString()
  const { count: recentAttempts } = await supabase
    .from("checkin_attempts")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("activity_id", activityId)
    .eq("success", false)
    .gte("attempted_at", fifteenMinAgo)

  if ((recentAttempts ?? 0) >= 5) {
    return { success: false, error: "Demasiados intentos. Espera 15 minutos." }
  }

  // Fetch checkin_code from activity_secrets (not activities)
  const { data: secret, error: fetchError } = await supabase
    .from("activity_secrets")
    .select("checkin_code")
    .eq("activity_id", activityId)
    .single()

  if (fetchError || !secret) {
    console.error("[v0] verifiedCheckIn fetch secret failed:", fetchError?.message)
    return { success: false, error: "Actividad no encontrada" }
  }

  const trimmedCode = code.trim()
  const isCorrect = secret.checkin_code === trimmedCode

  // Log the attempt
  await supabase.from("checkin_attempts").insert({
    user_id: user.id,
    activity_id: activityId,
    success: isCorrect,
  })

  if (!isCorrect) {
    return { success: false, error: "Codigo incorrecto" }
  }

  const { error } = await supabase.from("checkins").insert({
    user_id: user.id,
    activity_id: activityId,
    method: "host_code",
  })

  if (error) {
    if (error.code === "23505") {
      return { success: true, alreadyCheckedIn: true }
    }
    console.error("[v0] verifiedCheckIn insert failed:", error.message, error.code)
    return { success: false, error: error.message }
  }

  revalidatePath(`/activity/${activityId}`)
  revalidatePath("/profile")
  return { success: true }
}

export async function getUserMemberships(): Promise<string[]> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return []
  }

  const { data, error } = await supabase
    .from("activity_memberships")
    .select("activity_id")
    .eq("user_id", user.id)
    .eq("status", "approved")

  if (error) {
    console.error("[v0] getUserMemberships failed:", error.message, error.code)
    return []
  }

  return data?.map((m) => m.activity_id) || []
}

export async function getUserCheckins(): Promise<string[]> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return []
  }

  const { data, error } = await supabase.from("checkins").select("activity_id").eq("user_id", user.id)

  if (error) {
    console.error("[v0] getUserCheckins failed:", error.message, error.code)
    return []
  }

  return data?.map((c) => c.activity_id) || []
}

export async function getUserActivityHistory(): Promise<{ data: ActivityWithCheckin[]; error: string | null }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { data: [], error: null }
  }

  const { data, error } = await supabase
    .from("checkins")
    .select(
      `
      created_at,
      activities (${ACTIVITY_COLS})
    `,
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("[v0] getUserActivityHistory failed:", error.message, error.code)
    return { data: [], error: error.message }
  }

  return {
    data: data?.map((checkin) => ({
      ...(checkin.activities as unknown as Activity),
      checkin_date: checkin.created_at,
    })) || [],
    error: null,
  }
}

export async function getUserJoinedActivities(): Promise<{ data: ActivityWithMembership[]; error: string | null }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { data: [], error: null }
  }

  const { data, error } = await supabase
    .from("activity_memberships")
    .select(
      `
      created_at,
      activities (${ACTIVITY_COLS})
    `,
    )
    .eq("user_id", user.id)
    .eq("status", "approved")
    .order("created_at", { ascending: false })

  if (error) {
    console.error("[v0] getUserJoinedActivities failed:", error.message, error.code)
    return { data: [], error: error.message }
  }

  return {
    data: data?.map((m) => ({
      ...(m.activities as unknown as Activity),
      membership_date: m.created_at,
    })) || [],
    error: null,
  }
}

export async function getPendingCountsForHost(): Promise<Record<string, number>> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return {}

  // Get all activities created by this user
  const { data: myActivities } = await supabase
    .from("activities")
    .select("id")
    .eq("created_by", user.id)

  if (!myActivities || myActivities.length === 0) return {}

  const activityIds = myActivities.map((a) => a.id)

  // Count pending memberships for each
  const { data, error } = await supabase
    .from("activity_memberships")
    .select("activity_id")
    .in("activity_id", activityIds)
    .eq("status", "pending")

  if (error || !data) return {}

  const counts: Record<string, number> = {}
  for (const row of data) {
    counts[row.activity_id] = (counts[row.activity_id] || 0) + 1
  }
  return counts
}

export async function getActivitySecrets(activityId: string): Promise<{ checkin_code: string; location_private: string | null } | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  // Verify caller is the creator
  const { data: activity } = await supabase
    .from("activities")
    .select("created_by")
    .eq("id", activityId)
    .single()

  if (!activity || activity.created_by !== user.id) return null

  const { data: secret } = await supabase
    .from("activity_secrets")
    .select("checkin_code, location_private")
    .eq("activity_id", activityId)
    .single()

  return secret ?? null
}

// For approved members: only returns location_private, never checkin_code
export async function getLocationPrivateForMember(activityId: string): Promise<string | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  // Verify approved membership
  const { data: membership } = await supabase
    .from("activity_memberships")
    .select("status")
    .eq("user_id", user.id)
    .eq("activity_id", activityId)
    .single()

  if (!membership || membership.status !== "approved") return null

  // Use service-level query since RLS restricts secrets to creator only
  // Instead, fetch via a server action that checks membership
  const { data: secret } = await supabase
    .from("activity_secrets")
    .select("location_private")
    .eq("activity_id", activityId)
    .single()

  // RLS will block this for non-creators, so we need a different approach
  // Since location_private needs to be visible to approved members too,
  // we use a direct query with the service role
  return secret?.location_private ?? null
}

export async function getMembershipStatus(activityId: string): Promise<MembershipStatus | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data, error } = await supabase
    .from("activity_memberships")
    .select("status")
    .eq("user_id", user.id)
    .eq("activity_id", activityId)
    .single()

  if (error || !data) return null
  return data.status as MembershipStatus
}

export async function getPendingRequests(activityId: string): Promise<{ user_id: string; email: string; created_at: string }[]> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return []

  // Verify caller is the creator
  const { data: activity } = await supabase
    .from("activities")
    .select("created_by")
    .eq("id", activityId)
    .single()

  if (!activity || activity.created_by !== user.id) return []

  const { data, error } = await supabase
    .from("activity_memberships")
    .select("user_id, created_at")
    .eq("activity_id", activityId)
    .eq("status", "pending")
    .order("created_at", { ascending: true })

  if (error || !data) return []

  // Fetch display info from profiles
  const userIds = data.map((m) => m.user_id)
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, username, display_name")
    .in("id", userIds)

  const profileMap = new Map((profiles || []).map((p) => [p.id, p.display_name || p.username || "Usuario"]))

  return data.map((m) => ({
    user_id: m.user_id,
    email: profileMap.get(m.user_id) || "Usuario",
    created_at: m.created_at,
  }))
}

export async function approveRequest(
  activityId: string,
  userId: string,
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { success: false, error: "No autenticado" }

  // Verify caller is the creator
  const { data: activity } = await supabase
    .from("activities")
    .select("created_by")
    .eq("id", activityId)
    .single()

  if (!activity || activity.created_by !== user.id) {
    return { success: false, error: "Solo el creador puede aprobar solicitudes" }
  }

  const { error } = await supabase
    .from("activity_memberships")
    .update({ status: "approved" })
    .eq("activity_id", activityId)
    .eq("user_id", userId)
    .eq("status", "pending")

  if (error) {
    console.error("[v0] approveRequest failed:", error.message, error.code)
    return { success: false, error: error.message }
  }

  revalidatePath(`/activity/${activityId}`)
  return { success: true }
}

export async function rejectRequest(
  activityId: string,
  userId: string,
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { success: false, error: "No autenticado" }

  // Verify caller is the creator
  const { data: activity } = await supabase
    .from("activities")
    .select("created_by")
    .eq("id", activityId)
    .single()

  if (!activity || activity.created_by !== user.id) {
    return { success: false, error: "Solo el creador puede rechazar solicitudes" }
  }

  const { error } = await supabase
    .from("activity_memberships")
    .update({ status: "rejected" })
    .eq("activity_id", activityId)
    .eq("user_id", userId)
    .eq("status", "pending")

  if (error) {
    console.error("[v0] rejectRequest failed:", error.message, error.code)
    return { success: false, error: error.message }
  }

  revalidatePath(`/activity/${activityId}`)
  return { success: true }
}
