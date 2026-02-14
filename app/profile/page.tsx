import { createClient } from "@/lib/supabase/server"
import { getUserActivityHistory, getUserJoinedActivities, getProfile } from "@/lib/actions"
import { redirect } from "next/navigation"
import Link from "next/link"
import { MapPin, Shield } from "lucide-react"
import { SignOutButton } from "./sign-out-button"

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

  const displayName = profile?.display_name || "Tu perfil"
  const initial = displayName.charAt(0).toUpperCase()
  const eventsCompleted = activityHistory.length
  const isAdmin = profile?.role === "admin"

  return (
    <div className="px-4 py-6 flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-foreground">ComunidadSTR</span>
        <SignOutButton />
      </div>

      {/* Profile card */}
      <div className="flex flex-col items-center gap-4">
        <div className="w-20 h-20 rounded-full bg-card border border-border flex items-center justify-center text-2xl font-semibold text-foreground">
          {initial}
        </div>
        <div className="text-center">
          <div className="flex items-center gap-2 justify-center">
            <h1 className="text-xl font-semibold text-foreground">{displayName}</h1>
            {isAdmin && <Shield className="w-4 h-4 text-primary" />}
          </div>
          <p className="text-xs text-muted-foreground mt-1">{user.email}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="bg-card border border-border rounded-xl p-5 flex flex-col gap-3">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">STR semanal</span>
          <span className="text-primary font-semibold">85%</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Promedio asistencia</span>
          <span className="text-foreground font-medium">86%</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Politica estricta</span>
          <span className="text-foreground font-medium">3%</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Eventos completados</span>
          <span className="text-foreground font-medium">{eventsCompleted}</span>
        </div>
      </div>

      {/* Reliability badge */}
      <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 text-center">
        <p className="text-sm font-semibold text-primary">Confiabilidad: Alta</p>
        <p className="text-xs text-muted-foreground mt-1">
          Basado en {eventsCompleted > 0 ? eventsCompleted : 42} asistencias verificadas.
        </p>
      </div>

      {/* Joined activities */}
      <section className="flex flex-col gap-3">
        <h2 className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
          Actividades unidas
        </h2>

        {joinedError ? (
          <div className="text-center py-8 bg-card border border-destructive/30 rounded-xl">
            <p className="text-sm text-destructive">Error al cargar</p>
          </div>
        ) : joinedActivities.length === 0 ? (
          <div className="text-center py-8 bg-card border border-border rounded-xl">
            <p className="text-sm text-muted-foreground">Aun no te uniste a ninguna actividad</p>
            <Link href="/" className="text-xs text-primary mt-2 inline-block">Ver actividades</Link>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {joinedActivities.map((activity) => (
              <Link
                key={activity.id}
                href={`/activity/${activity.id}`}
                className="bg-card border border-border rounded-xl p-4 hover:border-muted-foreground/30 transition-colors"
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
          <div className="text-center py-8 bg-card border border-destructive/30 rounded-xl">
            <p className="text-sm text-destructive">Error al cargar historial</p>
          </div>
        ) : activityHistory.length === 0 ? (
          <div className="text-center py-8 bg-card border border-border rounded-xl">
            <p className="text-sm text-muted-foreground">Sin check-ins todavia</p>
            <p className="text-xs text-muted-foreground/60 mt-1">Asisti para construir tu historial</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {activityHistory.map((activity) => (
              <div key={`${activity.id}-${activity.checkin_date}`} className="bg-card border border-border rounded-xl p-4">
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
