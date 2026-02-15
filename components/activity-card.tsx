import Link from "next/link"
import { MapPin, Clock } from "lucide-react"
import type { Activity } from "@/lib/types"
import { getEventState, type EventState } from "@/lib/event-time"

const SHORT_DAY_LABELS: Record<string, string> = {
  monday: "Lun",
  tuesday: "Mar",
  wednesday: "Mie",
  thursday: "Jue",
  friday: "Vie",
  saturday: "Sab",
  sunday: "Dom",
}

const DAY_ORDER = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]

const MODE_PILL: Record<string, string> = {
  OPEN: "bg-primary/15 text-primary",
  STRUCTURED: "bg-[#4CC9F0]/15 text-[#4CC9F0]",
  COMPETITIVE: "bg-[#FFBE0B]/15 text-[#FFBE0B]",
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
        weekday: "short",
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
      })

  const pillStyle = MODE_PILL[activity.mode] || MODE_PILL.OPEN
  const eventState: EventState = activity.is_recurring ? "UPCOMING" : getEventState(activity.starts_at)

  return (
    <Link
      href={`/activity/${activity.id}`}
      className="block bg-card border border-border rounded-2xl p-5 hover:border-muted-foreground/30 transition-colors"
    >
      <div className="flex items-center gap-2 mb-3">
        <span className={`text-[10px] font-semibold uppercase tracking-widest px-2.5 py-1 rounded-md ${pillStyle}`}>
          {activity.mode}
        </span>
        {isBoosted && (
          <span className="text-[10px] font-semibold uppercase tracking-widest px-2.5 py-1 rounded-md bg-primary/10 text-primary border border-primary/20">
            Boost
          </span>
        )}
        {eventState === "LIVE" && (
          <span className="text-[10px] font-semibold uppercase tracking-widest px-2.5 py-1 rounded-md bg-primary/15 text-primary">
            En curso
          </span>
        )}
        {eventState === "GRACE" && (
          <span className="text-[10px] font-semibold uppercase tracking-widest px-2.5 py-1 rounded-md bg-muted text-muted-foreground">
            Finalizado
          </span>
        )}
      </div>

      <h3 className="text-base font-semibold text-foreground leading-tight mb-3">
        {activity.title}
      </h3>

      <div className="flex flex-col gap-1.5 mb-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          <span>{activity.spot_name}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span>{formattedDate}</span>
        </div>
      </div>

      {isOwn && pendingCount > 0 && (
        <div className="flex items-center gap-2 text-xs text-primary mb-3">
          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold">
            {pendingCount}
          </span>
          <span className="font-medium">
            {pendingCount === 1 ? "Solicitud pendiente" : "Solicitudes pendientes"}
          </span>
        </div>
      )}

      {activity.capacity && (
        <div className="flex items-center justify-between pt-3 border-t border-border">
          <span className="text-xs text-muted-foreground">Cupo</span>
          <span className="text-xs text-foreground font-medium">{activity.capacity} lugares</span>
        </div>
      )}
    </Link>
  )
}
