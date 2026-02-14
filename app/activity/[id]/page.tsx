import { notFound } from "next/navigation"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Clock, MapPin, Users, Repeat, CalendarPlus, KeyRound, Lock } from "lucide-react"
import { getActivity, getMembershipStatus, getUserCheckins, getPendingRequests, getActivitySecrets, getLocationPrivateForMember } from "@/lib/actions"
import { createClient } from "@/lib/supabase/server"
import { JoinButton } from "./join-button"
import { CheckinCodeInput } from "./checkin-code-input"
import { PendingRequests } from "./pending-requests"
import { ShareButton } from "./share-button"
import { FlyerGenerator } from "@/components/flyer-generator"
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

  const [membershipStatus, checkins] = user
    ? await Promise.all([getMembershipStatus(id), getUserCheckins()])
    : [null, []]

  const isApproved = membershipStatus === "approved"
  const isCheckedIn = checkins.includes(id)
  const isCreator = user?.id === activity.created_by

  // Fetch secrets: creator gets everything, approved member gets location_private only
  const [pendingRequests, secrets, memberLocationPrivate] = await Promise.all([
    isCreator ? getPendingRequests(id) : Promise.resolve([]),
    isCreator ? getActivitySecrets(id) : Promise.resolve(null),
    !isCreator && isApproved ? getLocationPrivateForMember(id) : Promise.resolve(null),
  ])

  const checkinCode = secrets?.checkin_code ?? null
  const locationPrivate = secrets?.location_private ?? memberLocationPrivate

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
        {/* Public location -- always visible */}
        <div className="flex items-start gap-3">
          <MapPin className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
          <div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">
              Lugar
            </p>
            <p className="text-sm text-foreground">{activity.spot_name}</p>
          </div>
        </div>

        {/* Private location -- only rendered if fetched via getActivitySecrets or getLocationPrivateForMember */}
        {locationPrivate && (
          <div className="flex items-start gap-3">
            <Lock className="w-4 h-4 text-accent mt-0.5 shrink-0" />
            <div>
              <p className="text-[10px] text-accent uppercase tracking-wider mb-1">
                Ubicacion exacta
              </p>
              <p className="text-sm text-foreground">{locationPrivate}</p>
            </div>
          </div>
        )}

        {/* Hint for non-approved users */}
        {!locationPrivate && !isCreator && !isApproved && (
          <div className="flex items-start gap-3">
            <Lock className="w-4 h-4 text-muted-foreground/50 mt-0.5 shrink-0" />
            <p className="text-[11px] text-muted-foreground/60 leading-relaxed">
              La ubicacion exacta se comparte al ser aprobado.
            </p>
          </div>
        )}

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
          membershipStatus={membershipStatus}
          isCheckedIn={isCheckedIn}
          isAuthenticated={!!user}
        />

        {/* Creator: show pending requests */}
        {isCreator && pendingRequests.length > 0 && (
          <PendingRequests activityId={id} requests={pendingRequests} />
        )}

        {/* Creator: show host check-in code (fetched from activity_secrets) */}
        {isCreator && checkinCode && (
          <div className="flex items-center gap-3 border border-border p-4">
            <KeyRound className="w-4 h-4 text-muted-foreground shrink-0" />
            <div className="flex-1">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">
                Tu codigo de check-in
              </p>
              <p className="text-2xl font-mono tracking-[0.4em] text-foreground">
                {checkinCode}
              </p>
            </div>
          </div>
        )}

        {/* Creator: AI flyer generator */}
        {isCreator && (
          <FlyerGenerator
            title={activity.title}
            date={formattedDate}
            locationLabel={locationPrivate || activity.spot_name}
            mode={activity.mode}
          />
        )}

        {/* Non-creator approved member: inline check-in code input */}
        {!isCreator && isApproved && !isCheckedIn && (
          <CheckinCodeInput activityId={id} />
        )}

        {/* Calendar link -- only for approved members */}
        {isApproved && (
          <a
            href={`/activity/${id}/calendar.ics`}
            download
            className="w-full h-10 flex items-center justify-center gap-2 border border-border text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors text-[10px] uppercase tracking-[0.2em]"
          >
            <CalendarPlus className="w-3.5 h-3.5" />
            Agregar al calendario
          </a>
        )}

        {/* Share -- visible to everyone */}
        <ShareButton activityId={id} title={activity.title} />
      </div>
    </div>
  )
}
