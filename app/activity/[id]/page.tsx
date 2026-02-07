import { notFound } from "next/navigation"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Clock, MapPin, Users, Repeat, CalendarPlus, KeyRound } from "lucide-react"
import { getActivity, getUserMemberships, getUserCheckins } from "@/lib/actions"
import { createClient } from "@/lib/supabase/server"
import { JoinButton } from "./join-button"
import { CheckinCodeInput } from "./checkin-code-input"
import type { RecurringSlot } from "@/lib/types"

const DAY_LABELS: Record<string, string> = {
  monday: "Lunes",
  tuesday: "Martes",
  wednesday: "Miercoles",
  thursday: "Jueves",
  friday: "Viernes",
  saturday: "Sabado",
  sunday: "Domingo",
}

const DAY_ORDER = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]

function formatRecurringDays(days: string[], schedule: RecurringSlot[]): string {
  const sorted = [...days].sort((a, b) => DAY_ORDER.indexOf(a) - DAY_ORDER.indexOf(b))
  const timeMap = new Map(schedule.map((s) => [s.day, s.time]))
  const labels = sorted.map((d) => {
    const time = timeMap.get(d)
    return time ? `${DAY_LABELS[d] || d} ${time}` : (DAY_LABELS[d] || d)
  })
  if (labels.length <= 2) return labels.join(" y ")
  return labels.slice(0, -1).join(", ") + " y " + labels[labels.length - 1]
}

interface ActivityPageProps {
  params: Promise<{ id: string }>
}

export default async function ActivityPage({ params }: ActivityPageProps) {
  const { id } = await params
  const activity = await getActivity(id)

  if (!activity) {
    notFound()
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const [memberships, checkins] = user
    ? await Promise.all([getUserMemberships(), getUserCheckins()])
    : [[], []]
  const isJoined = memberships.includes(id)
  const isCheckedIn = checkins.includes(id)
  const isCreator = user?.id === activity.created_by

  const formattedDate = activity.is_recurring
    ? formatRecurringDays(activity.recurring_days, activity.recurring_schedule || [])
    : new Date(activity.starts_at).toLocaleDateString("es-AR", {
        weekday: "long",
        month: "long",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })

  return (
    <div className="px-4 py-8">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wider mb-8 hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver
      </Link>

      <header className="mb-8">
        <div className="flex items-start justify-between gap-3 mb-4">
          <h1 className="text-xl font-medium text-foreground uppercase tracking-wide">
            {activity.title}
          </h1>
          <Badge
            variant={activity.mode === "OPEN" ? "default" : "secondary"}
            className="text-[10px] uppercase tracking-widest shrink-0"
          >
            {activity.mode}
          </Badge>
        </div>
      </header>

      <div className="flex flex-col gap-6 mb-10">
        <div className="flex items-start gap-3">
          <MapPin className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
          <div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">
              Lugar
            </p>
            <p className="text-sm text-foreground">{activity.spot_name}</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          {activity.is_recurring ? (
            <Repeat className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
          ) : (
            <Clock className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
          )}
          <div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">
              {activity.is_recurring ? "Recurrente" : "Fecha"}
            </p>
            <p className="text-sm text-foreground">{formattedDate}</p>
          </div>
        </div>

        {activity.capacity && (
          <div className="flex items-start gap-3">
            <Users className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
            <div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">
                Capacidad
              </p>
              <p className="text-sm text-foreground">{activity.capacity} lugares</p>
            </div>
          </div>
        )}

        {activity.description && (
          <div className="border-t border-border pt-6">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-2">
              Descripcion
            </p>
            <p className="text-sm text-foreground leading-relaxed">
              {activity.description}
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <JoinButton 
          activityId={id} 
          isJoined={isJoined} 
          isCheckedIn={isCheckedIn}
          isAuthenticated={!!user} 
        />

        {isCreator && isJoined && (
          <div className="flex items-center gap-3 border border-border p-4">
            <KeyRound className="w-4 h-4 text-muted-foreground shrink-0" />
            <div className="flex-1">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">
                Tu codigo de check-in
              </p>
              <p className="text-2xl font-mono tracking-[0.4em] text-foreground">
                {activity.checkin_code}
              </p>
            </div>
          </div>
        )}

        {!isCreator && isJoined && !isCheckedIn && (
          <CheckinCodeInput activityId={id} />
        )}

        {isJoined && (
          <a
            href={`/activity/${id}/calendar.ics`}
            download
            className="w-full h-10 flex items-center justify-center gap-2 border border-border text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors text-[10px] uppercase tracking-[0.2em]"
          >
            <CalendarPlus className="w-3.5 h-3.5" />
            Agregar al calendario
          </a>
        )}
      </div>
    </div>
  )
}
