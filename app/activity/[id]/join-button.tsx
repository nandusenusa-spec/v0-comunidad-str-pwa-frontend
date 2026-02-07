"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { joinActivity } from "@/lib/actions"
import Link from "next/link"
import type { MembershipStatus } from "@/lib/types"

interface JoinButtonProps {
  activityId: string
  membershipStatus: MembershipStatus | null
  isCheckedIn: boolean
  isAuthenticated: boolean
}

export function JoinButton({ activityId, membershipStatus, isCheckedIn, isAuthenticated }: JoinButtonProps) {
  const [status, setStatus] = useState(membershipStatus)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  if (!isAuthenticated) {
    return (
      <Button asChild className="w-full h-12 text-xs uppercase tracking-[0.2em] font-medium">
        <Link href={`/auth/login?next=/activity/${activityId}`}>Inicia sesion para unirte</Link>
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

  if (status === "approved") {
    return (
      <div className="w-full h-12 flex items-center justify-center border border-accent bg-accent/10 text-accent text-xs uppercase tracking-[0.2em] font-medium">
        Aprobado
      </div>
    )
  }

  if (status === "pending") {
    return (
      <div className="w-full h-12 flex items-center justify-center border border-border bg-muted/30 text-muted-foreground text-xs uppercase tracking-[0.2em] font-medium">
        Solicitud pendiente
      </div>
    )
  }

  if (status === "rejected") {
    return (
      <div className="w-full h-12 flex items-center justify-center border border-destructive/30 bg-destructive/5 text-destructive text-xs uppercase tracking-[0.2em] font-medium">
        Solicitud rechazada
      </div>
    )
  }

  const handleJoin = async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await joinActivity(activityId)
      if (result.success) {
        setStatus("pending")
        router.refresh()
      } else if (result.alreadyJoined) {
        setStatus("pending")
      } else {
        setError(result.error || "No se pudo enviar la solicitud")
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
        {loading ? "Enviando..." : "Solicitar unirme"}
      </Button>
      {error && (
        <p className="text-xs text-destructive uppercase tracking-wider text-center">{error}</p>
      )}
    </div>
  )
}
