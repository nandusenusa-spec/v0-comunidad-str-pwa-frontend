import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MapPin } from "lucide-react"
import type { Activity } from "@/lib/types"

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

interface ActivityCardProps {
  activity: Activity
  isOwn?: boolean
  pendingCount?: number
}

export function ActivityCard({ activity, isOwn, pendingCount = 0 }: ActivityCardProps) {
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

  return (
    <div className={`bg-card border border-border p-4 flex flex-col gap-3 ${isOwn ? "border-l-2 border-l-foreground" : ""}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-medium text-foreground uppercase tracking-wide">
            {activity.title}
          </h3>
          {isOwn && (
            <span className="text-[9px] text-muted-foreground/50 uppercase tracking-wider">
              Host
            </span>
          )}
        </div>
        <Badge
          variant={activity.mode === "OPEN" ? "default" : "secondary"}
          className="text-[10px] uppercase tracking-widest shrink-0"
        >
          {activity.mode}
        </Badge>
      </div>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <MapPin className="w-3.5 h-3.5" />
        <span>{activity.spot_name}</span>
      </div>
      {isOwn && pendingCount > 0 && (
        <div className="flex items-center gap-2 text-xs text-accent">
          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-accent text-accent-foreground text-[10px] font-medium">
            {pendingCount}
          </span>
          <span className="uppercase tracking-wider text-[10px]">
            {pendingCount === 1 ? "Solicitud pendiente" : "Solicitudes pendientes"}
          </span>
        </div>
      )}
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground uppercase tracking-wider">
          {activity.is_recurring ? `Recurrente: ${formattedDate}` : formattedDate}
        </span>
        <Button asChild variant="outline" size="sm" className="text-xs uppercase tracking-wider h-7 px-3 bg-transparent">
          <Link href={`/activity/${activity.id}`}>Ver</Link>
        </Button>
      </div>
    </div>
  )
}
