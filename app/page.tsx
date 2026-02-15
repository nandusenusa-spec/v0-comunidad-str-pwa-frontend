import { ActivitySearch } from "@/components/activity-search"
import { ActivityCard } from "@/components/activity-card"
import { getActivities, getPendingCountsForHost, getProfile } from "@/lib/actions"
import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import { Settings } from "lucide-react"

const FEATURED_IDS: string[] = []
function isFeatured(id: string) {
  return FEATURED_IDS.includes(id)
}

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const activities = await getActivities()

  const profile = user ? await getProfile() : null
  const displayName = profile?.display_name || user?.email?.split("@")[0] || ""
  const initial = displayName.charAt(0).toUpperCase()

  const myActivities = user
    ? activities.filter((a) => a.created_by === user.id)
    : []
  const otherActivities = user
    ? activities.filter((a) => a.created_by !== user.id)
    : activities

  const featuredActivities = otherActivities.filter((a) => isFeatured(a.id))
  const regularActivities = otherActivities.filter((a) => !isFeatured(a.id))

  const pendingCounts = user && myActivities.length > 0
    ? await getPendingCountsForHost()
    : {}

  return (
    <div className="flex flex-col gap-6 pb-4">
      {/* HEADER -- Ladder style: logo left, avatar right */}
      <header className="flex items-center justify-between px-5 pt-6">
        <h1 className="text-xl font-bold text-foreground tracking-tight">ComunidadSTR</h1>
        {user ? (
          <Link
            href="/profile"
            className="w-10 h-10 rounded-full bg-card border border-border flex items-center justify-center text-sm font-semibold text-foreground hover:border-primary/40 transition-colors"
          >
            {initial}
          </Link>
        ) : (
          <Link
            href="/auth/login"
            className="text-sm font-medium text-primary hover:text-primary/80 transition-colors"
          >
            Entrar
          </Link>
        )}
      </header>

      {/* FEATURED */}
      {featuredActivities.length > 0 && (
        <section className="flex flex-col gap-3 px-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
              Destacados en tu zona
            </h2>
            <span className="text-[10px] text-muted-foreground/60">Patrocinado</span>
          </div>
          <div className="flex flex-col gap-3">
            {featuredActivities.map((activity) => (
              <ActivityCard key={activity.id} activity={activity} isBoosted />
            ))}
          </div>
        </section>
      )}

      {/* MY ACTIVITIES */}
      {user && myActivities.length > 0 && (
        <section className="flex flex-col gap-3 px-4">
          <h2 className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
            Mis actividades
          </h2>
          <div className="flex flex-col gap-3">
            {myActivities.map((activity) => (
              <ActivityCard key={activity.id} activity={activity} isOwn pendingCount={pendingCounts[activity.id] || 0} />
            ))}
          </div>
        </section>
      )}

      {/* ALL ACTIVITIES */}
      <section className="flex flex-col gap-3 px-4">
        <h2 className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
          Actividades
        </h2>
        <ActivitySearch activities={regularActivities} hasUser={!!user} />
      </section>
    </div>
  )
}
