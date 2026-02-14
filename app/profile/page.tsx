import { createClient } from "@/lib/supabase/server"
import { getUserActivityHistory, getUserJoinedActivities, getProfile } from "@/lib/actions"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Calendar, MapPin, Check, Users, Shield } from "lucide-react"
import { SignOutButton } from "./sign-out-button"
import { Badge } from "@/components/ui/badge"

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

  return (
    <div className="px-4 py-8">
      <header className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <p className="text-[10px] text-muted-foreground uppercase tracking-[0.3em]">
            Privado
          </p>
          <SignOutButton />
        </div>
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-medium text-foreground tracking-tight">
            {profile?.display_name || "Tu perfil"}
          </h1>
          {profile?.role === "admin" && (
            <Badge variant="secondary" className="text-[10px] uppercase tracking-widest flex items-center gap-1">
              <Shield className="w-3 h-3" />
              Admin
            </Badge>
          )}
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          {user.email}
        </p>
        <p className="text-[10px] text-muted-foreground/70 mt-0.5">
          Miembro desde {profile?.created_at ? new Date(profile.created_at).toLocaleDateString("es-ES", { month: "long", year: "numeric" }) : "..."}
        </p>
      </header>

      <section className="mb-10">
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-xs text-muted-foreground uppercase tracking-[0.2em]">
              Actividades unidas
            </h2>
          </div>
          <p className="text-[11px] text-muted-foreground/70 ml-6">
            A lo que te comprometiste
          </p>
        </div>

        {joinedError ? (
          <div className="text-center py-8 border border-destructive/30 bg-destructive/5">
            <p className="text-sm text-destructive">
              Error al cargar actividades unidas
            </p>
            <p className="text-xs text-muted-foreground mt-1">{joinedError}</p>
          </div>
        ) : joinedActivities.length === 0 ? (
          <div className="text-center py-8 border border-border bg-card">
            <p className="text-sm text-muted-foreground">
              Aun no te uniste a ninguna actividad
            </p>
            <Link href="/" className="text-xs text-accent underline underline-offset-4 mt-2 inline-block">
              Ver actividades
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {joinedActivities.map((activity) => (
              <Link
                key={activity.id}
                href={`/activity/${activity.id}`}
                className="bg-card border border-border p-4 hover:border-muted-foreground transition-colors"
              >
                <h3 className="text-sm font-medium text-foreground uppercase tracking-wide mb-2">
                  {activity.title}
                </h3>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{activity.spot_name}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-1">
            <Check className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-xs text-muted-foreground uppercase tracking-[0.2em]">
              Historial de check-ins
            </h2>
          </div>
          <p className="text-[11px] text-muted-foreground/70 ml-6">
            A lo que realmente fuiste
          </p>
        </div>

        {historyError ? (
          <div className="text-center py-8 border border-destructive/30 bg-destructive/5">
            <p className="text-sm text-destructive">
              Error al cargar historial de check-ins
            </p>
            <p className="text-xs text-muted-foreground mt-1">{historyError}</p>
          </div>
        ) : activityHistory.length === 0 ? (
          <div className="text-center py-8 border border-border bg-card">
            <p className="text-sm text-muted-foreground">
              Sin check-ins todavia
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              Asisti para construir tu historial
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {activityHistory.map((activity) => (
              <div
                key={`${activity.id}-${activity.checkin_date}`}
                className="bg-card border border-border p-4"
              >
                <h3 className="text-sm font-medium text-foreground uppercase tracking-wide mb-3">
                  {activity.title}
                </h3>
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>
                      {activity.checkin_date
                        ? new Date(activity.checkin_date).toLocaleDateString("es-ES", {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                          })
                        : "Fecha desconocida"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{activity.spot_name}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
