import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, MapPin, Clock, KeyRound, CalendarPlus, Repeat, MoreVertical } from "lucide-react"
import { getActivity, getMembershipStatus, getUserCheckins, getPendingRequests, getActivitySecrets, getLocationPrivateForMember } from "@/lib/actions"
import { createClient } from "@/lib/supabase/server"
import { JoinButton } from "./join-button"
import { CheckinCodeInput } from "./checkin-code-input"
import { PendingRequests } from "./pending-requests"
import { ShareButton } from "./share-button"
import { FlyerGenerator } from "@/components/flyer-generator"
import type { RecurringSlot } from "@/lib/types"

const DAY_LABELS: Record<string, string> = {
  monday: "Lunes", tuesday: "Martes", wednesday: "Miercoles",
  thursday: "Jueves", friday: "Viernes", saturday: "Sabado", sunday: "Domingo",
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

const MODE_STYLES: Record<string, string> = {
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
  if (!activity) notFound()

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
        weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit",
      })

  const shortDate = activity.is_recurring
    ? formattedDate
    : new Date(activity.starts_at).toLocaleDateString("es-AR", {
        weekday: "short", day: "numeric", month: "short",
      }) + " - " + new Date(activity.starts_at).toLocaleTimeString("es-AR", {
        hour: "2-digit", minute: "2-digit",
      })

  const pillStyle = MODE_STYLES[activity.mode] || MODE_STYLES.OPEN
  const confirmedCount = 6 // placeholder until real count
  const capacityNum = activity.capacity || 8

  return (
    <div className="px-4 py-6 flex flex-col gap-5">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <span className="text-sm font-medium text-foreground">ComunidadSTR</span>
        <ShareButton activityId={id} title={activity.title} />
      </div>

      {/* Title + badge + date */}
      <div>
        <h1 className="text-xl font-bold text-foreground leading-tight text-balance mb-3">
          {activity.title}
        </h1>
        <div className="flex items-center gap-2">
          <span className={`text-[10px] font-semibold uppercase tracking-widest px-2.5 py-1 rounded-md ${pillStyle}`}>
            {activity.mode}
          </span>
          <span className="text-sm text-muted-foreground">{shortDate}</span>
        </div>
      </div>

      {/* Map placeholder / Location card */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="h-40 bg-[#0D1620] flex items-center justify-center relative">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-card/80" />
          <MapPin className="w-8 h-8 text-primary/60 relative z-10" />
        </div>
        <div className="p-4">
          <p className="text-sm font-medium text-foreground">{activity.spot_name}</p>
          {locationPrivate && (
            <p className="text-xs text-primary mt-1">{locationPrivate}</p>
          )}
          {!locationPrivate && !isCreator && !isApproved && (
            <p className="text-xs text-muted-foreground/50 mt-1">Ubicacion exacta visible al ser aprobado.</p>
          )}
        </div>
      </div>

      {/* Organizer card */}
      <div className="bg-card border border-border rounded-2xl p-5 flex flex-col gap-3">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Organizador</span>
          <span className="text-foreground font-medium">Fernando S.</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Promedio asistencia</span>
          <span className="text-foreground font-medium">88%</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Cancelaciones tardias</span>
          <span className="text-foreground font-medium">3%</span>
        </div>
      </div>

      {/* Deposit card */}
      <div className="bg-card border border-border rounded-2xl p-5">
        <div className="flex justify-between items-center text-sm mb-2">
          <span className="text-foreground font-medium">Deposito reembolsable:</span>
          <span className="text-primary font-bold">$7</span>
        </div>
        <div className="w-full h-1 bg-border rounded-full overflow-hidden mb-2">
          <div className="h-full bg-primary/40 rounded-full" style={{ width: "70%" }} />
        </div>
        <p className="text-[11px] text-muted-foreground/60">Se devuelve automaticamente tras check-in</p>
      </div>

      {/* Capacity */}
      {activity.capacity && (
        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-sm">
            <span className="text-foreground font-medium">Confirmados</span>
            <span className="text-foreground font-medium">{confirmedCount} / {capacityNum}</span>
          </div>
          <div className="h-1.5 bg-border rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all"
              style={{ width: `${(confirmedCount / capacityNum) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Description */}
      {activity.description && (
        <div className="bg-card border border-border rounded-2xl p-5">
          <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium mb-2">Descripcion</p>
          <p className="text-sm text-foreground leading-relaxed">{activity.description}</p>
        </div>
      )}

      {/* Date details -- only if recurring */}
      {activity.is_recurring && (
        <div className="flex items-start gap-3 px-1">
          <Repeat className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Recurrente</p>
            <p className="text-sm text-foreground">{formattedDate}</p>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col gap-3 pt-2">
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
          <div className="bg-card border border-border rounded-2xl p-4 flex items-center gap-3">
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
