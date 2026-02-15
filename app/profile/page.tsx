import { createClient } from "@/lib/supabase/server"
import { getUserActivityHistory, getUserJoinedActivities, getProfile } from "@/lib/actions"
import { redirect } from "next/navigation"
import Link from "next/link"
import { MapPin, Pencil, Settings } from "lucide-react"
import { SignOutButton } from "./sign-out-button"
import { ProfileStats } from "@/components/profile/profile-stats"
import { ProfileCalendar } from "@/components/profile/profile-calendar"

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect("/auth/login")

  const [historyResult, joinedResult, profile] = await Promise.all([
    getUserActivityHistory(),
    getUserJoinedActivities(),
    getProfile(),
  ])

  const activityHistory = historyResult.data
  const joinedActivities = joinedResult.data

  const displayName = profile?.display_name || user.email?.split("@")[0] || "Usuario"
  const initial = displayName.charAt(0).toUpperCase()
  const memberSince = profile?.created_at || user.created_at || new Date().toISOString()
  const memberDate = new Date(memberSince).toLocaleDateString("es-ES", { month: "short", year: "numeric" })

  return (
    <div className="flex flex-col pb-4">
      {/* Background image area -- like Ladder's profile header */}
      <div className="relative h-40 bg-gradient-to-br from-[#0F1923] to-[#162030]">
        {/* Settings gear top-right */}
        <div className="absolute top-4 right-4">
          <SignOutButton />
        </div>

        {/* Avatar overlapping bottom-left -- Ladder pattern */}
        <div className="absolute -bottom-12 left-5">
          <div className="w-24 h-24 rounded-full bg-card border-4 border-background flex items-center justify-center text-3xl font-bold text-foreground">
            {initial}
          </div>
        </div>
      </div>

      {/* Name + badges below avatar */}
      <div className="px-5 pt-16 flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-foreground">{displayName}</h1>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <span className="text-primary font-medium">STR</span> ComunidadSTR
          </span>
          <span>{memberDate}</span>
        </div>
      </div>

      {/* Bio placeholder */}
      <div className="px-5 mt-3">
        <p className="text-sm text-muted-foreground italic">Tu bio va aca. Tus deportes, motivaciones, horarios preferidos.</p>
      </div>

      {/* EDIT PROFILE button -- full width pill like Ladder */}
      <div className="px-5 mt-4">
        <Link
          href="/profile/edit"
          className="flex items-center justify-center gap-2 w-full h-12 rounded-full border border-border bg-card text-sm font-medium text-foreground hover:border-muted-foreground/50 transition-colors"
        >
          <Pencil className="w-4 h-4" />
          EDITAR PERFIL
        </Link>
      </div>

      {/* 4 stat circles -- like Ladder's Workouts/Minutes/Calories/Cheers */}
      <div className="px-5 mt-6">
        <ProfileStats
          eventsCompleted={activityHistory.length}
          eventsJoined={joinedActivities.length}
        />
      </div>

      {/* History calendar -- like Ladder's monthly calendar */}
      <div className="px-5 mt-8">
        <ProfileCalendar checkins={activityHistory} />
      </div>

      {/* Joined activities list */}
      <div className="px-5 mt-8">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-foreground">Actividades</h2>
          <Link href="/" className="text-xs text-primary font-medium">Ver todas</Link>
        </div>

        {joinedActivities.length === 0 ? (
          <div className="text-center py-8 bg-card rounded-2xl border border-border">
            <p className="text-sm text-muted-foreground">Aun no te uniste a ninguna actividad</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {joinedActivities.map((activity) => (
              <Link
                key={activity.id}
                href={`/activity/${activity.id}`}
                className="flex items-center gap-4 bg-card border border-border rounded-2xl p-4 hover:border-muted-foreground/30 transition-colors"
              >
                <div className="w-14 h-14 rounded-xl bg-secondary flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-foreground truncate">{activity.title}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">{activity.spot_name}</p>
                </div>
                <span className="text-muted-foreground text-lg">{'>'}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
