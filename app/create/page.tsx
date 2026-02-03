import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { CreateActivityForm } from "./create-form"

export default async function CreateActivityPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  return (
    <div className="px-4 py-8">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wider mb-8 hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </Link>

      <header className="mb-8">
        <p className="text-[10px] text-muted-foreground uppercase tracking-[0.3em] mb-2">
          ComunidadSTR
        </p>
        <h1 className="text-xl font-medium text-foreground tracking-tight">
          Create activity
        </h1>
      </header>

      <div className="p-3 border border-border bg-card/50 mb-6">
        <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
          MVP: validation is mock
        </p>
      </div>

      <CreateActivityForm />
    </div>
  )
}
