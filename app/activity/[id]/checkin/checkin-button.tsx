"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { checkIn } from "@/lib/actions"
import { MapPin, Check } from "lucide-react"
import Link from "next/link"

interface CheckinButtonProps {
  activityId: string
  alreadyCheckedIn: boolean
}

export function CheckinButton({ activityId, alreadyCheckedIn }: CheckinButtonProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [isCheckedIn, setIsCheckedIn] = useState(alreadyCheckedIn)
  const [error, setError] = useState<string | null>(null)

  const handleCheckin = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const result = await checkIn(activityId)
      if (!result.success && !result.alreadyCheckedIn) {
        setError(result.error || "Failed to check in")
        return
      }
      setIsCheckedIn(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  if (isCheckedIn) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <div className="w-16 h-16 bg-accent/20 rounded-full flex items-center justify-center mb-6">
          <Check className="w-8 h-8 text-accent" />
        </div>
        <h2 className="text-lg font-medium text-foreground mb-2">
          Check-in registered
        </h2>
        <p className="text-sm text-muted-foreground text-center mb-8">
          You&apos;re confirmed at this activity.
        </p>
        <Button asChild variant="outline" className="text-xs uppercase tracking-wider bg-transparent">
          <Link href="/profile">View your profile</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center justify-center py-12">
      <Button
        onClick={handleCheckin}
        disabled={isLoading}
        className="w-32 h-32 rounded-full text-sm uppercase tracking-wider flex flex-col gap-2"
      >
        <MapPin className="w-8 h-8" />
        {isLoading ? "..." : "I'm at the spot"}
      </Button>

      {error && (
        <p className="text-xs text-destructive uppercase tracking-wider mt-6">{error}</p>
      )}

      <p className="text-xs text-muted-foreground text-center mt-8 max-w-[240px]">
        Tap to confirm your presence at this activity.
      </p>
    </div>
  )
}
