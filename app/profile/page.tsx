import { createClient } from "@/lib/supabase/server"
import { getUserActivityHistory, getUserJoinedActivities, getProfile } from "@/lib/actions"
import { redirect } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, MapPin } from "lucide-react"
import { SignOutButton } from "./sign-out-button"
import { ProfileHeader } from "@/components/profile/profile-header"
import { STRMetrics } from "@/components/profile/str-metrics"

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const [historyResult, joinedResult, profile] = await Promise.all([
    getUserActivityHistory(),
    getUserJoinedActivities(),
    getProfile(),
  ])

  const activityHistory = historyResult.data
  const joinedActivities = joinedResult.data
  const historyError = historyResult.error
  const joinedError = joinedResult.error

  const displayName = profile?.display_name || user.email?.split("@")[0] || "Usuario"
  const memberSince = profile?.created_at || user.created_at || new Date().toISOString()

  return (
    <div className="px-4 py-6 flex flex-col gap-6">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <span className="text-sm font-medium text-foreground">ComunidadSTR</span>
        <SignOutButton />
      </div>

      {/* Profile header -- large avatar + name */}
      <ProfileHeader
        displayName={displayName}
        memberSince={memberSince}
      />

      {/* STR Metrics */}
      <STRMetrics
        serverEventsCompleted={activityHistory.length}
        serverEventsJoined={joinedActivities.length}
      />

      {/* Joined activities */}
      <section className="flex flex-col gap-3">
        <h2 className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
          Actividades unidas
        </h2>

        {joinedError ? (
          <div className="text-center py-8 bg-card border border-destructive/30 rounded-2xl">
            <p className="text-sm text-destructive">Error al cargar</p>
          </div>
        ) : joinedActivities.length === 0 ? (
          <div className="text-center py-8 bg-card border border-border rounded-2xl">
            <p className="text-sm text-muted-foreground">Aun no te uniste a ninguna actividad</p>
            <Link href="/" className="text-xs text-primary mt-2 inline-block">Ver actividades</Link>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {joinedActivities.map((activity) => (
              <Link
                key={activity.id}
                href={`/activity/${activity.id}`}
                className="bg-card border border-border rounded-2xl p-4 hover:border-muted-foreground/30 transition-colors"
              >
                <h3 className="text-sm font-medium text-foreground mb-1">{activity.title}</h3>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{activity.spot_name}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Check-in history */}
      <section className="flex flex-col gap-3">
        <h2 className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
          Historial de check-ins
        </h2>

        {historyError ? (
          <div className="text-center py-8 bg-card border border-destructive/30 rounded-2xl">
            <p className="text-sm text-destructive">Error al cargar historial</p>
          </div>
        ) : activityHistory.length === 0 ? (
          <div className="text-center py-8 bg-card border border-border rounded-2xl">
            <p className="text-sm text-muted-foreground">Sin check-ins todavia</p>
            <p className="text-xs text-muted-foreground/60 mt-1">Asisti para construir tu historial</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {activityHistory.map((activity) => (
              <div key={`${activity.id}-${activity.checkin_date}`} className="bg-card border border-border rounded-2xl p-4">
                <h3 className="text-sm font-medium text-foreground mb-2">{activity.title}</h3>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span>
                    {activity.checkin_date
                      ? new Date(activity.checkin_date).toLocaleDateString("es-ES", { weekday: "short", month: "short", day: "numeric" })
                      : "Fecha desconocida"}
                  </span>
                  <span>{activity.spot_name}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
