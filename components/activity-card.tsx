import Link from "next/link"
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

const MODE_COLORS: Record<string, string> = {
  OPEN: "border-l-[#C6FF00]",
  STRUCTURED: "border-l-[#4CC9F0]",
  COMPETITIVE: "border-l-[#FFBE0B]",
}

const MODE_PILL_COLORS: Record<string, string> = {
  OPEN: "bg-[#C6FF00] text-[#0D0D1A]",
  STRUCTURED: "bg-[#4CC9F0] text-[#0D0D1A]",
  COMPETITIVE: "bg-[#FFBE0B] text-[#0D0D1A]",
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
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })

  const modeColor = MODE_COLORS[activity.mode] || MODE_COLORS.OPEN
  const pillColor = MODE_PILL_COLORS[activity.mode] || MODE_PILL_COLORS.OPEN

  const eventState: EventState = activity.is_recurring ? "UPCOMING" : getEventState(activity.starts_at)

  return (
    <div className={`bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.15)] border-l-4 ${modeColor} p-4 flex flex-col gap-3 rounded-lg`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className={`inline-block text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded ${pillColor}`}>
              {activity.mode}
            </span>
            {isBoosted && (
              <span className="inline-block text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded border border-[rgba(255,255,255,0.15)] text-[#C6FF00]">
                Boost
              </span>
            )}
            {eventState === "LIVE" && (
              <span className="inline-block text-[11px] uppercase tracking-[0.18em] px-2 py-0.5 rounded border border-[rgba(255,255,255,0.15)] bg-[rgba(255,255,255,0.05)] text-[#C6FF00]">
                En curso
              </span>
            )}
            {eventState === "GRACE" && (
              <span className="inline-block text-[11px] uppercase tracking-[0.18em] px-2 py-0.5 rounded border border-[rgba(255,255,255,0.15)] bg-[rgba(255,255,255,0.05)] text-[rgba(255,255,255,0.6)]">
                Finalizado
              </span>
            )}
          </div>
          <h3 className="text-lg font-bold text-foreground uppercase tracking-wide leading-tight">
            {activity.title}
          </h3>
        </div>
        <Link
          href={`/activity/${activity.id}`}
          className="text-[11px] uppercase tracking-wider font-semibold border border-[rgba(255,255,255,0.25)] text-foreground px-4 py-1.5 rounded hover:border-primary hover:text-primary transition-colors shrink-0 mt-1"
        >
          Ver
        </Link>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="text-[11px]">{'○'}</span>
          <span>{activity.spot_name}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="text-[11px]">{'◷'}</span>
          <span className="uppercase tracking-wider text-[11px]">
            {activity.is_recurring ? formattedDate : formattedDate}
          </span>
        </div>
      </div>

      {isOwn && pendingCount > 0 && (
        <div className="flex items-center gap-2 text-xs text-primary">
          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold">
            {pendingCount}
          </span>
          <span className="uppercase tracking-wider text-[10px] font-semibold">
            {pendingCount === 1 ? "Solicitud pendiente" : "Solicitudes pendientes"}
          </span>
        </div>
      )}

      <div className="flex items-center gap-2 pt-1 border-t border-[rgba(255,255,255,0.08)]">
        <div className="w-6 h-6 rounded-full bg-[rgba(255,255,255,0.1)] flex items-center justify-center text-[10px] font-bold text-foreground">
          F
        </div>
        <div>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Organizador verificado</p>
          <p className="text-xs text-foreground font-medium">Fernando S.</p>
        </div>
        {activity.capacity && (
          <span className="ml-auto text-[11px] text-primary font-mono font-bold">
            {'•'} {activity.capacity}
          </span>
        )}
      </div>
    </div>
  )
}
