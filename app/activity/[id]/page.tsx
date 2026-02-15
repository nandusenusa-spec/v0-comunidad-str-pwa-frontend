import { notFound } from "next/navigation"
import Link from "next/link"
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

const MODE_PILL: Record<string, string> = {
  OPEN: "bg-primary/15 text-primary",
  STRUCTURED: "bg-[#4CC9F0]/15 text-[#4CC9F0]",
  COMPETITIVE: "bg-[#FFBE0B]/15 text-[#FFBE0B]",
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

  const pillStyle = MODE_PILL[activity.mode] || MODE_PILL.OPEN

  return (
    <div className="px-4 py-6">
      {/* Top nav */}
      <div className="flex items-center justify-between mb-6">
        <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <span className="text-sm font-medium text-foreground">ComunidadSTR</span>
        <ShareButton activityId={id} title={activity.title} />
      </div>

      {/* Title + meta */}
      <h1 className="text-xl font-semibold text-foreground leading-tight mb-3">
        {activity.title}
      </h1>

      <div className="flex items-center gap-2 mb-5">
        <span className={`text-[10px] font-semibold uppercase tracking-widest px-2.5 py-1 rounded-md ${pillStyle}`}>
          {activity.mode}
        </span>
        <span className="text-sm text-muted-foreground">{formattedDate}</span>
      </div>

      {/* Location */}
      <div className="bg-card border border-border rounded-xl p-4 mb-4 flex items-start gap-3">
        <MapPin className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
        <div>
          <p className="text-sm text-foreground font-medium">{activity.spot_name}</p>
          {locationPrivate && (
            <p className="text-xs text-primary mt-1">{locationPrivate}</p>
          )}
          {!locationPrivate && !isCreator && !isApproved && (
            <p className="text-xs text-muted-foreground/60 mt-1">
              Ubicacion exacta visible al ser aprobado.
            </p>
          )}
        </div>
      </div>

      {/* Reliability card -- matching mockup */}
      <div className="bg-card border border-border rounded-xl p-4 mb-4 flex flex-col gap-3">
        <div className="flex flex-col gap-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Organizador</span>
            <span className="text-foreground font-medium">Fernando S.</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Promedio asistencia</span>
            <span className="text-foreground font-medium">88%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Cancelaciones tardias</span>
            <span className="text-foreground font-medium">3%</span>
          </div>
        </div>
      </div>

      {/* Deposit info */}
      <div className="bg-card border border-border rounded-xl p-4 mb-4">
        <div className="flex justify-between items-center text-sm mb-1">
          <span className="text-muted-foreground">Deposito reembolsable</span>
          <span className="text-primary font-semibold">$7</span>
        </div>
        <p className="text-[11px] text-muted-foreground/60">Se devuelve automaticamente tras check-in.</p>
      </div>

      {/* Capacity */}
      {activity.capacity && (
        <div className="mb-5">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-foreground font-medium">Confirmados</span>
            <span className="text-foreground font-medium">
              {'6 / '}{activity.capacity}
            </span>
          </div>
          <div className="h-1.5 bg-border rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full" style={{ width: `${(6 / activity.capacity) * 100}%` }} />
          </div>
        </div>
      )}

      {/* Description */}
      {activity.description && (
        <div className="mb-6">
          <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium mb-2">Descripcion</p>
          <p className="text-sm text-foreground leading-relaxed">{activity.description}</p>
        </div>
      )}

      {/* Date details */}
      <div className="flex items-start gap-3 mb-6">
        {activity.is_recurring ? (
          <Repeat className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
        ) : (
          <Clock className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
        )}
        <div>
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
            {activity.is_recurring ? "Recurrente" : "Fecha"}
          </p>
          <p className="text-sm text-foreground">{formattedDate}</p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-3">
        <JoinButton
          activityId={id}
          membershipStatus={membershipStatus}
          isCheckedIn={isCheckedIn}
          isAuthenticated={!!user}
        />

        {isCreator && pendingRequests.length > 0 && (
          <PendingRequests activityId={id} requests={pendingRequests} />
        )}

        {isCreator && checkinCode && (
          <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
            <KeyRound className="w-4 h-4 text-muted-foreground shrink-0" />
            <div className="flex-1">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Tu codigo de check-in</p>
              <p className="text-2xl font-mono tracking-[0.4em] text-foreground">{checkinCode}</p>
            </div>
          </div>
        )}

        {isCreator && (
          <FlyerGenerator
            title={activity.title}
            date={formattedDate}
            locationLabel={locationPrivate || activity.spot_name}
            mode={activity.mode}
          />
        )}

        {!isCreator && isApproved && !isCheckedIn && (
          <CheckinCodeInput activityId={id} />
        )}

        {isApproved && (
          <a
            href={`/activity/${id}/calendar.ics`}
            download
            className="w-full h-11 flex items-center justify-center gap-2 border border-border text-muted-foreground hover:text-foreground hover:border-muted-foreground/30 transition-colors text-xs rounded-xl"
          >
            <CalendarPlus className="w-4 h-4" />
            Agregar al calendario
          </a>
        )}
      </div>
    </div>
  )
}
