"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidateTag } from "next/cache"
import type { Activity, ActivityWithCheckin, ActivityWithMembership, Profile } from "./types"

export async function getProfile(): Promise<Profile | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single()

  if (error) {
    console.error("Error fetching profile:", error)
    return null
  }

  return data
}

export async function getActivities(): Promise<Activity[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("activities")
    .select("*")
    .order("starts_at", { ascending: true })

  if (error) {
    console.error("Error fetching activities:", error)
    return []
  }

  return data || []
}

export async function getActivity(id: string): Promise<Activity | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("activities")
    .select("*")
    .eq("id", id)
    .single()

  if (error) {
    console.error("Error fetching activity:", error)
    return null
  }

  return data
}

export async function createActivity(formData: {
  title: string
  mode: "OPEN" | "STRUCTURED"
  spot_name: string
  starts_at: string
  description?: string
  capacity?: number
}): Promise<{ success: boolean; error?: string; activityId?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { success: false, error: "Not authenticated" }
  }

  const { data, error } = await supabase
    .from("activities")
    .insert({
      title: formData.title,
      mode: formData.mode,
      spot_name: formData.spot_name,
      starts_at: formData.starts_at,
      description: formData.description || null,
      capacity: formData.capacity || null,
      created_by: user.id,
    })
    .select("id")
    .single()

  if (error) {
    console.error("Error creating activity:", error)
    return { success: false, error: error.message }
  }

  revalidateTag("activities", "max")
  return { success: true, activityId: data.id }
}

export async function joinActivity(activityId: string): Promise<{ success: boolean; error?: string; alreadyJoined?: boolean }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { success: false, error: "Not authenticated" }
  }

  const { error } = await supabase
    .from("activity_memberships")
    .insert({
      user_id: user.id,
      activity_id: activityId,
      status: "joined"
    })

  if (error) {
    if (error.code === "23505") {
      return { success: true, alreadyJoined: true }
    }
    console.error("Error joining activity:", error)
    return { success: false, error: error.message }
  }

  revalidateTag("memberships", "max")
  return { success: true }
}

export async function checkIn(activityId: string): Promise<{ success: boolean; error?: string; alreadyCheckedIn?: boolean }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { success: false, error: "Not authenticated" }
  }

  const { error } = await supabase
    .from("checkins")
    .insert({
      user_id: user.id,
      activity_id: activityId,
      method: "mock"
    })

  if (error) {
    if (error.code === "23505") {
      return { success: true, alreadyCheckedIn: true }
    }
    console.error("Error checking in:", error)
    return { success: false, error: error.message }
  }

  revalidateTag("checkins", "max")
  return { success: true }
}

export async function getUserMemberships(): Promise<string[]> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return []
  }

  const { data, error } = await supabase
    .from("activity_memberships")
    .select("activity_id")
    .eq("user_id", user.id)
    .eq("status", "joined")

  if (error) {
    console.error("Error fetching memberships:", error)
    return []
  }

  return data?.map((m) => m.activity_id) || []
}

export async function getUserCheckins(): Promise<string[]> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return []
  }

  const { data, error } = await supabase
    .from("checkins")
    .select("activity_id")
    .eq("user_id", user.id)

  if (error) {
    console.error("Error fetching checkins:", error)
    return []
  }

  return data?.map((c) => c.activity_id) || []
}

export async function getUserActivityHistory(): Promise<ActivityWithCheckin[]> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return []
  }

  const { data, error } = await supabase
    .from("checkins")
    .select(`
      checked_in_at,
      activities (*)
    `)
    .eq("user_id", user.id)
    .order("checked_in_at", { ascending: false })

  if (error) {
    console.error("Error fetching activity history:", error)
    return []
  }

  return data?.map((checkin) => ({
    ...(checkin.activities as Activity),
    checkin_date: checkin.checked_in_at
  })) || []
}

export async function getUserJoinedActivities(): Promise<ActivityWithMembership[]> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return []
  }

  const { data, error } = await supabase
    .from("activity_memberships")
    .select(`
      joined_at,
      activities (*)
    `)
    .eq("user_id", user.id)
    .eq("status", "joined")
    .order("joined_at", { ascending: false })

  if (error) {
    console.error("Error fetching joined activities:", error)
    return []
  }

  return data?.map((m) => ({
    ...(m.activities as Activity),
    membership_date: m.joined_at
  })) || []
}
