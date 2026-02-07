import { ActivitySearch } from "@/components/activity-search"
import { ActivityCard } from "@/components/activity-card"
import { getActivities, getPendingCountsForHost } from "@/lib/actions"
import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Plus, User } from "lucide-react"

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

  const pendingCounts = user && myActivities.length > 0
    ? await getPendingCountsForHost()
    : {}

  return (
    <div className="px-4 py-8">
      <header className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <p className="text-[10px] text-muted-foreground uppercase tracking-[0.3em]">
            ComunidadSTR
          </p>
          {!user && (
            <Button asChild variant="outline" size="sm" className="text-[10px] uppercase tracking-wider h-6 px-2 bg-transparent">
              <Link href="/auth/login">Entrar</Link>
            </Button>
          )}
        </div>
        <h1 className="text-2xl font-medium text-foreground tracking-tight">
          Aqui nos movemos. No scrolleamos.
        </h1>
        <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
          Unite a actividades reales cerca tuyo. Sin feeds. Sin scroll.
        </p>
      </header>

      {user && (
        <div className="flex gap-3 mb-8">
          <Button asChild className="flex-1 h-11 text-xs uppercase tracking-wider">
            <Link href="/create">
              <Plus className="w-4 h-4 mr-2" />
              Crear actividad
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-11 px-4 bg-transparent">
            <Link href="/profile">
              <User className="w-4 h-4" />
            </Link>
          </Button>
        </div>
      )}

      {user && myActivities.length > 0 && (
        <section className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1.5 h-1.5 bg-foreground rounded-full" />
            <h2 className="text-xs text-muted-foreground uppercase tracking-[0.2em]">
              Mis actividades
            </h2>
            <span className="text-[10px] text-muted-foreground/50 ml-auto">
              {myActivities.length}
            </span>
          </div>
          <div className="flex flex-col gap-3">
            {myActivities.map((activity) => (
              <ActivityCard key={activity.id} activity={activity} isOwn pendingCount={pendingCounts[activity.id] || 0} />
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="flex items-center gap-2 mb-4">
          <div className="w-1.5 h-1.5 bg-accent rounded-full" />
          <h2 className="text-xs text-muted-foreground uppercase tracking-[0.2em]">
            Actividades cerca tuyo
          </h2>
        </div>

        <ActivitySearch activities={otherActivities} hasUser={!!user} />
      </section>
    </div>
  )
}
