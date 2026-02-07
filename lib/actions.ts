"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import type { Activity, ActivityWithCheckin, ActivityWithMembership, Profile, RecurringSlot } from "./types"

function generateCheckinCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000))
}

export async function getProfile(): Promise<Profile | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  const { data, error } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  if (error) {
    console.error("[v0] getProfile failed:", error.message, error.code)
    return null
  }

  return data
}

export async function getActivities(): Promise<Activity[]> {
  const supabase = await createClient()
  const { data, error } = await supabase.from("activities").select("*").order("starts_at", { ascending: true })

  if (error) {
    console.error("[v0] getActivities failed:", error.message, error.code)
    return []
  }

  return data || []
}

export async function getActivity(id: string): Promise<Activity | null> {
  const supabase = await createClient()
  const { data, error } = await supabase.from("activities").select("*").eq("id", id).single()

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
      checkin_code: generateCheckinCode(),
      created_by: user.id,
    })
    .select("id")
    .single()

  if (error) {
    console.error("[v0] createActivity failed:", error.message, error.code)
    return { success: false, error: error.message }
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

  // Fetch activity to validate code
  const { data: activity, error: fetchError } = await supabase
    .from("activities")
    .select("checkin_code")
    .eq("id", activityId)
    .single()

  if (fetchError || !activity) {
    console.error("[v0] verifiedCheckIn fetch failed:", fetchError?.message, fetchError?.code)
    return { success: false, error: "Actividad no encontrada" }
  }

  if (activity.checkin_code !== code.trim()) {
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
      activities (*)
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
      activities (*)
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
