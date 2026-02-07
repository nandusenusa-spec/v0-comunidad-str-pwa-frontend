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

  const { data: activity, error } = await supabase
    .from("activities")
    .select("*")
    .eq("id", id)
    .single()

  if (error || !activity) {
    return NextResponse.json({ error: "Activity not found" }, { status: 404 })
  }

  const now = new Date()
  const startsAt = new Date(activity.starts_at)
  const durationMs = 60 * 60 * 1000 // 60 minutes default
  const endsAt = new Date(startsAt.getTime() + durationMs)

  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ComunidadSTR//Calendar//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${activity.id}@comunidadstr`,
    `DTSTAMP:${toICSDate(now)}`,
    `DTSTART:${toICSDate(startsAt)}`,
    `DTEND:${toICSDate(endsAt)}`,
    `SUMMARY:${escapeICS(activity.title)}`,
    `LOCATION:${escapeICS(activity.spot_name)}`,
  ]

  if (activity.description) {
    lines.push(`DESCRIPTION:${escapeICS(activity.description)}`)
  }

  if (activity.is_recurring && activity.recurring_days?.length > 0) {
    const byDay = activity.recurring_days
      .map((d: string) => DAY_TO_ICS[d])
      .filter(Boolean)
      .join(",")
    lines.push(`RRULE:FREQ=WEEKLY;BYDAY=${byDay}`)
  }

  lines.push("END:VEVENT", "END:VCALENDAR")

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
