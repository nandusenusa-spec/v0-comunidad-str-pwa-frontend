"use client"

import React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { createActivity } from "@/lib/actions"

export function CreateActivityForm() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [mode, setMode] = useState<"OPEN" | "STRUCTURED">("OPEN")

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    const title = formData.get("title") as string
    const spot_name = formData.get("spot_name") as string
    const starts_at = formData.get("starts_at") as string
    const description = formData.get("description") as string
    const capacity = formData.get("capacity") as string

    try {
      const result = await createActivity({
        title,
        mode,
        spot_name,
        starts_at: new Date(starts_at).toISOString(),
        description: description || undefined,
        capacity: capacity ? parseInt(capacity, 10) : undefined,
      })

      if (!result.success) {
        setError(result.error || "Failed to create activity")
        return
      }

      router.push(`/activity/${result.activityId}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Label className="text-xs uppercase tracking-wider text-muted-foreground">
          Mode
        </Label>
        <div className="flex gap-2">
          <Button
            type="button"
            variant={mode === "OPEN" ? "default" : "outline"}
            className={`flex-1 h-10 text-xs uppercase tracking-wider ${mode === "OPEN" ? "" : "bg-transparent"}`}
            onClick={() => setMode("OPEN")}
          >
            Open
          </Button>
          <Button
            type="button"
            variant={mode === "STRUCTURED" ? "default" : "outline"}
            className={`flex-1 h-10 text-xs uppercase tracking-wider ${mode === "STRUCTURED" ? "" : "bg-transparent"}`}
            onClick={() => setMode("STRUCTURED")}
          >
            Structured
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="title" className="text-xs uppercase tracking-wider text-muted-foreground">
          Title
        </Label>
        <Input
          id="title"
          name="title"
          placeholder="Morning run"
          required
          className="h-12 bg-card border-border text-foreground placeholder:text-muted-foreground"
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="spot_name" className="text-xs uppercase tracking-wider text-muted-foreground">
          Spot name
        </Label>
        <Input
          id="spot_name"
          name="spot_name"
          placeholder="Central Park entrance"
          required
          className="h-12 bg-card border-border text-foreground placeholder:text-muted-foreground"
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="starts_at" className="text-xs uppercase tracking-wider text-muted-foreground">
          Starts at
        </Label>
        <Input
          id="starts_at"
          name="starts_at"
          type="datetime-local"
          required
          className="h-12 bg-card border-border text-foreground"
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="description" className="text-xs uppercase tracking-wider text-muted-foreground">
          Description (optional)
        </Label>
        <Textarea
          id="description"
          name="description"
          placeholder="What should participants know?"
          className="min-h-[100px] bg-card border-border text-foreground placeholder:text-muted-foreground resize-none"
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="capacity" className="text-xs uppercase tracking-wider text-muted-foreground">
          Capacity (optional)
        </Label>
        <Input
          id="capacity"
          name="capacity"
          type="number"
          min="1"
          placeholder="Leave empty for unlimited"
          className="h-12 bg-card border-border text-foreground placeholder:text-muted-foreground"
        />
      </div>

      {error && (
        <p className="text-xs text-destructive uppercase tracking-wider">{error}</p>
      )}

      <Button
        type="submit"
        className="w-full h-12 text-xs uppercase tracking-[0.2em] font-medium mt-2"
        disabled={isLoading}
      >
        {isLoading ? "Creating..." : "Create activity"}
      </Button>
    </form>
  )
}
