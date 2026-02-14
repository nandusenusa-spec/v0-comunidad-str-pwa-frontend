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
    <div className="px-4 py-6 flex flex-col gap-8">
      {/* HERO */}
      <header className="flex flex-col gap-5 pt-4">
        <div className="flex items-center justify-between">
          <p className="text-[11px] text-muted-foreground uppercase tracking-[0.3em] font-semibold">
            ComunidadSTR
          </p>
          <Link
            href={user ? "/create" : "/auth/login"}
            className="text-[11px] uppercase tracking-wider font-semibold border border-primary text-primary px-5 py-2.5 rounded-lg hover:bg-primary hover:text-primary-foreground transition-colors"
          >
            {user ? "+ Crear actividad" : "Entrar"}
          </Link>
        </div>

        <div>
          <h1 className="text-[40px] font-black text-foreground leading-[0.95] tracking-[-0.03em] text-balance">
            {'ORGANIZA.'}
            <br />
            {'ASISTE.'}
            <br />
            {'CUMPLE.'}
          </h1>
          <p className="text-sm text-muted-foreground mt-4 leading-relaxed">
            Sin feeds. <span className="text-foreground font-semibold">Sin likes.</span> Accion real.
          </p>
        </div>
      </header>

      {/* DESTACADOS EN TU ZONA */}
      {featuredActivities.length > 0 && (
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-primary rounded-full" />
              <h2 className="text-[11px] text-muted-foreground uppercase tracking-[0.2em] font-semibold">
                Destacados en tu zona
              </h2>
            </div>
            <span className="text-[10px] text-muted-foreground/50 italic">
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

      {/* PANEL DE ACTIVIDADES */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-primary rounded-full" />
            <h2 className="text-[11px] text-muted-foreground uppercase tracking-[0.2em] font-semibold">
              Panel de actividades
            </h2>
          </div>
          <span className="text-[11px] text-primary font-mono font-bold">
            80% STR
          </span>
        </div>

        {user && myActivities.length > 0 && (
          <div className="flex flex-col gap-3">
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest">
              Mis actividades ({myActivities.length})
            </p>
            {myActivities.map((activity) => (
              <ActivityCard key={activity.id} activity={activity} isOwn pendingCount={pendingCounts[activity.id] || 0} />
            ))}
          </div>
        )}

        <ActivitySearch activities={regularActivities} hasUser={!!user} />
      </section>
    </div>
  )
}
