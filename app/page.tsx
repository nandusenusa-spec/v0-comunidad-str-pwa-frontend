import { ActivitySearch } from "@/components/activity-search"
import { ActivityCard } from "@/components/activity-card"
import { getActivities, getPendingCountsForHost } from "@/lib/actions"
import { createClient } from "@/lib/supabase/server"
import Link from "next/link"

// Mock featured IDs -- swap for real DB query later
const FEATURED_IDS: string[] = []
function isFeatured(id: string) {
  return FEATURED_IDS.includes(id)
}

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const activities = await getActivities()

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
    <div className="px-4 py-6 flex flex-col gap-6">
      {/* HEADER */}
      <header className="flex items-center justify-between pt-2">
        <h1 className="text-lg font-semibold text-foreground tracking-tight">
          ComunidadSTR
        </h1>
        {!user && (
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
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
              Destacados en tu zona
            </h2>
            <span className="text-[10px] text-muted-foreground/60">
              Visibilidad patrocinada
            </span>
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
        <section className="flex flex-col gap-3">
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
      <section className="flex flex-col gap-3">
        <h2 className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
          Actividades
        </h2>
        <ActivitySearch activities={regularActivities} hasUser={!!user} />
      </section>
    </div>
  )
}
