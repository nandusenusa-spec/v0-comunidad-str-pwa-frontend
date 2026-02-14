import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

const DAY_TO_ICS: Record<string, string> = {
  monday: "MO",
  tuesday: "TU",
  wednesday: "WE",
  thursday: "TH",
  friday: "FR",
  saturday: "SA",
  sunday: "SU",
}

function toICSDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")
}

function escapeICS(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n")
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()

  // Require authentication
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
  }

  const { data: activity, error } = await supabase
    .from("activities")
    .select("id, title, spot_name, starts_at, description, is_recurring, recurring_days, recurring_schedule, created_by")
    .eq("id", id)
    .single()

  if (error || !activity) {
    return NextResponse.json({ error: "Activity not found" }, { status: 404 })
  }

  // Only allow creator or approved members to download calendar
  const isCreator = activity.created_by === user.id
  if (!isCreator) {
    const { data: membership } = await supabase
      .from("activity_memberships")
      .select("status")
      .eq("user_id", user.id)
      .eq("activity_id", id)
      .single()

    if (!membership || membership.status !== "approved") {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 })
    }
  }

  const now = new Date()
  const durationMs = 60 * 60 * 1000 // 60 minutes default
  const schedule = (activity.recurring_schedule || []) as { day: string; time: string }[]
  const timeMap = new Map(schedule.map((s: { day: string; time: string }) => [s.day, s.time]))

  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ComunidadSTR//Calendar//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ]

  if (activity.is_recurring && activity.recurring_days?.length > 0) {
    // Check if all days share the same time (or no times at all)
    const times = activity.recurring_days.map((d: string) => timeMap.get(d) || "")
    const allSame = times.every((t: string) => t === times[0])

    if (allSame) {
      // Single VEVENT with RRULE BYDAY for all days
      const refTime = times[0] || "12:00"
      const [h, m] = refTime.split(":").map(Number)
      const refDate = new Date()
      refDate.setHours(h, m, 0, 0)
      const refEnd = new Date(refDate.getTime() + durationMs)
      const byDay = activity.recurring_days.map((d: string) => DAY_TO_ICS[d]).filter(Boolean).join(",")

      lines.push(
        "BEGIN:VEVENT",
        `UID:${activity.id}@comunidadstr`,
        `DTSTAMP:${toICSDate(now)}`,
        `DTSTART:${toICSDate(refDate)}`,
        `DTEND:${toICSDate(refEnd)}`,
        `SUMMARY:${escapeICS(activity.title)}`,
        `LOCATION:${escapeICS(activity.spot_name)}`,
        `RRULE:FREQ=WEEKLY;BYDAY=${byDay}`,
      )
      if (activity.description) lines.push(`DESCRIPTION:${escapeICS(activity.description)}`)
      lines.push("END:VEVENT")
    } else {
      // Separate VEVENT per day with different times
      for (const day of activity.recurring_days as string[]) {
        const time = timeMap.get(day) || "12:00"
        const [h, m] = time.split(":").map(Number)
        const refDate = new Date()
        refDate.setHours(h, m, 0, 0)
        const refEnd = new Date(refDate.getTime() + durationMs)
        const icsDay = DAY_TO_ICS[day]
        if (!icsDay) continue

        lines.push(
          "BEGIN:VEVENT",
          `UID:${activity.id}-${day}@comunidadstr`,
          `DTSTAMP:${toICSDate(now)}`,
          `DTSTART:${toICSDate(refDate)}`,
          `DTEND:${toICSDate(refEnd)}`,
          `SUMMARY:${escapeICS(activity.title)}`,
          `LOCATION:${escapeICS(activity.spot_name)}`,
          `RRULE:FREQ=WEEKLY;BYDAY=${icsDay}`,
        )
        if (activity.description) lines.push(`DESCRIPTION:${escapeICS(activity.description)}`)
        lines.push("END:VEVENT")
      }
    }
  } else {
    // One-time event
    const startsAt = new Date(activity.starts_at)
    const endsAt = new Date(startsAt.getTime() + durationMs)
    lines.push(
      "BEGIN:VEVENT",
      `UID:${activity.id}@comunidadstr`,
      `DTSTAMP:${toICSDate(now)}`,
      `DTSTART:${toICSDate(startsAt)}`,
      `DTEND:${toICSDate(endsAt)}`,
      `SUMMARY:${escapeICS(activity.title)}`,
      `LOCATION:${escapeICS(activity.spot_name)}`,
    )
    if (activity.description) lines.push(`DESCRIPTION:${escapeICS(activity.description)}`)
    lines.push("END:VEVENT")
  }

  lines.push("END:VCALENDAR")

  const icsContent = lines.join("\r\n")
  const filename = `${activity.title.replace(/[^a-zA-Z0-9]/g, "_")}.ics`

  return new NextResponse(icsContent, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  })
}
