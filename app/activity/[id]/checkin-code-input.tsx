"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { verifiedCheckIn } from "@/lib/actions"

interface CheckinCodeInputProps {
  activityId: string
}

export function CheckinCodeInput({ activityId }: CheckinCodeInputProps) {
  const [code, setCode] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const router = useRouter()

  const handleSubmit = async () => {
    if (code.trim().length !== 6) {
      setError("El codigo debe tener 6 digitos")
      return
    }

    setLoading(true)
    setError(null)

    try {
      const result = await verifiedCheckIn(activityId, code)
      if (result.success || result.alreadyCheckedIn) {
        setSuccess(true)
        router.refresh()
      } else {
        setError(result.error || "Error al hacer check-in")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocurrio un error")
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="w-full py-3 flex items-center justify-center border border-accent bg-accent/10 text-accent text-xs uppercase tracking-[0.2em] font-medium">
        Check-in confirmado
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
        Codigo del host
      </p>
      <div className="flex gap-2">
        <Input
          type="text"
          inputMode="numeric"
          maxLength={6}
          placeholder="000000"
          value={code}
          onChange={(e) => {
            const val = e.target.value.replace(/\D/g, "").slice(0, 6)
            setCode(val)
            setError(null)
          }}
          className="h-12 bg-card border-border text-foreground text-center text-lg tracking-[0.5em] font-mono flex-1"
        />
        <Button
          onClick={handleSubmit}
          disabled={loading || code.length !== 6}
          className="h-12 px-6 text-xs uppercase tracking-wider"
        >
          {loading ? "..." : "Confirmar"}
        </Button>
      </div>
      {error && (
        <p className="text-xs text-destructive uppercase tracking-wider">{error}</p>
      )}
    </div>
  )
}
