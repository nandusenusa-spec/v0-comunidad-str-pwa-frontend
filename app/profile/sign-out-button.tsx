"use client"

import { Button } from "@/components/ui/button"
import { LogOut } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

export function SignOutButton() {
  const router = useRouter()

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/")
    router.refresh()
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleSignOut}
      className="text-[10px] uppercase tracking-wider h-6 px-2 text-muted-foreground hover:text-foreground"
    >
      <LogOut className="w-3.5 h-3.5 mr-1" />
      Sign out
    </Button>
  )
}
