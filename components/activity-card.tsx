import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MapPin } from "lucide-react"
import type { Activity } from "@/lib/types"

interface ActivityCardProps {
  activity: Activity
}

export function ActivityCard({ activity }: ActivityCardProps) {
  const formattedDate = new Date(activity.starts_at).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })

  return (
    <div className="bg-card border border-border p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-medium text-foreground uppercase tracking-wide">
          {activity.title}
        </h3>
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
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground uppercase tracking-wider">
          {formattedDate}
        </span>
        <Button asChild variant="outline" size="sm" className="text-xs uppercase tracking-wider h-7 px-3 bg-transparent">
          <Link href={`/activity/${activity.id}`}>View</Link>
        </Button>
      </div>
    </div>
  )
}
