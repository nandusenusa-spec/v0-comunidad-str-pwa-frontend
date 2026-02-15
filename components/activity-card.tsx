import Link from "next/link"
import { MapPin, Clock, Users } from "lucide-react"
import type { Activity } from "@/lib/types"
import { getEventState, type EventState } from "@/lib/event-time"

const SHORT_DAY_LABELS: Record<string, string> = {
  monday: "Lun", tuesday: "Mar", wednesday: "Mie", thursday: "Jue",
  friday: "Vie", saturday: "Sab", sunday: "Dom",
}
const DAY_ORDER = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]

const MODE_PILL: Record<string, string> = {
  OPEN: "bg-primary/20 text-primary",
  STRUCTURED: "bg-[#4CC9F0]/20 text-[#4CC9F0]",
  COMPETITIVE: "bg-[#FFBE0B]/20 text-[#FFBE0B]",
}

interface ActivityCardProps {
  activity: Activity
  isOwn?: boolean
  isBoosted?: boolean
  pendingCount?: number
}

export function ActivityCard({ activity, isOwn, isBoosted, pendingCount = 0 }: ActivityCardProps) {
  const schedule = (activity.recurring_schedule || []) as { day: string; time: string }[]
  const timeMap = new Map(schedule.map((s) => [s.day, s.time]))

  const formattedDate = activity.is_recurring
    ? activity.recurring_days
        .sort((a, b) => DAY_ORDER.indexOf(a) - DAY_ORDER.indexOf(b))
        .map((d) => {
          const time = timeMap.get(d)
          return time ? `${SHORT_DAY_LABELS[d] || d} ${time}` : (SHORT_DAY_LABELS[d] || d)
        })
        .join(", ")
    : new Date(activity.starts_at).toLocaleDateString("es-AR", {
        weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit",
      })

  const pillStyle = MODE_PILL[activity.mode] || MODE_PILL.OPEN
  const eventState: EventState = activity.is_recurring ? "UPCOMING" : getEventState(activity.starts_at)

  return (
    <Link
      href={`/activity/${activity.id}`}
      className="block rounded-2xl overflow-hidden bg-card border border-border hover:border-muted-foreground/30 transition-colors"
    >
      {/* Top gradient area simulating image placeholder */}
      <div className="relative h-28 bg-gradient-to-br from-[#162030] to-[#0F1923]">
        {/* Mode badge top-left */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className={`text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-lg ${pillStyle}`}>
            {activity.mode}
          </span>
          {isBoosted && (
            <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-lg bg-primary/15 text-primary border border-primary/20">
              Boost
            </span>
          )}
        </div>

        {/* Live/finished badge top-right */}
        {eventState === "LIVE" && (
          <div className="absolute top-3 right-3">
            <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-lg bg-primary text-primary-foreground">
              En vivo
            </span>
          </div>
        )}

        {/* Pending count badge for owners */}
        {isOwn && pendingCount > 0 && (
          <div className="absolute top-3 right-3">
            <span className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-primary text-primary-foreground">
              {pendingCount} {pendingCount === 1 ? "solicitud" : "solicitudes"}
            </span>
          </div>
        )}

        {/* Capacity indicator at bottom of image area */}
        {activity.capacity && (
          <div className="absolute bottom-3 right-3 flex items-center gap-1 text-xs text-muted-foreground bg-background/80 backdrop-blur-sm px-2 py-1 rounded-lg">
            <Users className="w-3.5 h-3.5" />
            <span>{activity.capacity}</span>
          </div>
        )}
      </div>

      {/* Content area below */}
      <div className="p-4 flex flex-col gap-2.5">
        <h3 className="text-base font-bold text-foreground leading-tight">
          {activity.title}
        </h3>

        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            {activity.spot_name}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            {formattedDate}
          </span>
        </div>
      </div>
    </Link>
  )
}
