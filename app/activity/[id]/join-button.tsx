"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { joinActivity } from "@/lib/actions"
import Link from "next/link"

interface JoinButtonProps {
  activityId: string
  isJoined: boolean
  isCheckedIn: boolean
  isAuthenticated: boolean
}

export function JoinButton({ activityId, isJoined, isCheckedIn, isAuthenticated }: JoinButtonProps) {
  const [joined, setJoined] = useState(isJoined)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  if (!isAuthenticated) {
    return (
      <Button asChild className="w-full h-12 text-xs uppercase tracking-[0.2em] font-medium">
        <Link href="/auth/login">Inicia sesion para unirte</Link>
      </Button>
    )
  }

  if (isCheckedIn) {
    return (
      <div className="w-full h-12 flex items-center justify-center border border-accent bg-accent/10 text-accent text-xs uppercase tracking-[0.2em] font-medium">
        Asististe
      </div>
    )
  }

  if (joined) {
    return (
      <div className="w-full h-12 flex items-center justify-center border border-accent bg-accent/10 text-accent text-xs uppercase tracking-[0.2em] font-medium">
        Te uniste
      </div>
    )
  }

  const handleJoin = async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await joinActivity(activityId)
      if (result.success || result.alreadyJoined) {
        setJoined(true)
        router.refresh()
      } else {
        setError(result.error || "No se pudo unir a la actividad")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocurrio un error")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Button 
        onClick={handleJoin}
        disabled={loading}
        className="w-full h-12 text-xs uppercase tracking-[0.2em] font-medium"
      >
        {loading ? "Uniendose..." : "Unirme"}
      </Button>
      {error && (
        <p className="text-xs text-destructive uppercase tracking-wider text-center">{error}</p>
      )}
    </div>
  )
}
