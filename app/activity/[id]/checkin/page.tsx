import { createClient } from "@/lib/supabase/server"
import { getActivity, getUserCheckins } from "@/lib/actions"
import { redirect, notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { CheckinButton } from "./checkin-button"

interface CheckinPageProps {
  params: Promise<{ id: string }>
}

export default async function CheckinPage({ params }: CheckinPageProps) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const activity = await getActivity(id)

  if (!activity) {
    notFound()
  }

  const checkins = await getUserCheckins()
  const alreadyCheckedIn = checkins.includes(id)

  return (
    <div className="px-4 py-8 min-h-[calc(100vh-5rem)]">
      <Link
        href={`/activity/${id}`}
        className="inline-flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wider mb-8 hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to activity
      </Link>

      <header className="mb-8">
        <p className="text-[10px] text-muted-foreground uppercase tracking-[0.3em] mb-2">
          Check-in
        </p>
        <h1 className="text-xl font-medium text-foreground tracking-tight">
          {activity.title}
        </h1>
        <p className="text-xs text-muted-foreground mt-2">
          {activity.spot_name}
        </p>
      </header>

      <div className="p-3 border border-border bg-card/50 mb-8">
        <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
          MVP: validation is mock
        </p>
      </div>

      <CheckinButton 
        activityId={id} 
        alreadyCheckedIn={alreadyCheckedIn} 
      />
    </div>
  )
}
