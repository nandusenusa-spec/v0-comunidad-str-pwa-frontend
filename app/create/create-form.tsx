"use client"

import React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { createActivity } from "@/lib/actions"

const WEEKDAYS = [
  { value: "monday", label: "Lun" },
  { value: "tuesday", label: "Mar" },
  { value: "wednesday", label: "Mie" },
  { value: "thursday", label: "Jue" },
  { value: "friday", label: "Vie" },
  { value: "saturday", label: "Sab" },
  { value: "sunday", label: "Dom" },
]

export function CreateActivityForm() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [mode, setMode] = useState<"OPEN" | "STRUCTURED">("OPEN")
  const [isRecurring, setIsRecurring] = useState(false)
  const [selectedDays, setSelectedDays] = useState<string[]>([])
  const [dayTimes, setDayTimes] = useState<Record<string, string>>({})

  const toggleDay = (day: string) => {
    setSelectedDays((prev) => {
      if (prev.includes(day)) {
        setDayTimes((t) => {
          const next = { ...t }
          delete next[day]
          return next
        })
        return prev.filter((d) => d !== day)
      }
      // Copy time from first existing day, or default empty
      const existingTime = Object.values(dayTimes)[0] || ""
      setDayTimes((t) => ({ ...t, [day]: existingTime }))
      return [...prev, day]
    })
  }

  const updateDayTime = (day: string, time: string) => {
    setDayTimes((t) => ({ ...t, [day]: time }))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    const title = formData.get("title") as string
    const spot_name = formData.get("spot_name") as string
    const description = formData.get("description") as string
    const capacity = formData.get("capacity") as string
    const location_private = formData.get("location_private") as string

    // Client-side validation
    if (isRecurring) {
      if (selectedDays.length === 0) {
        setError("Selecciona al menos un dia de la semana.")
        setIsLoading(false)
        return
      }
      const missingTime = selectedDays.some((d) => !dayTimes[d])
      if (missingTime) {
        setError("Completa la hora para cada dia seleccionado.")
        setIsLoading(false)
        return
      }
    } else {
      const starts_at = formData.get("starts_at") as string
      if (!starts_at) {
        setError("Selecciona una fecha y hora.")
        setIsLoading(false)
        return
      }
      if (new Date(starts_at) <= new Date()) {
        setError("La actividad debe ser en una fecha futura.")
        setIsLoading(false)
        return
      }
    }

    const starts_at = isRecurring
      ? new Date().toISOString()
      : new Date(formData.get("starts_at") as string).toISOString()

    try {
      const recurringSchedule = isRecurring
        ? selectedDays.map((d) => ({ day: d, time: dayTimes[d] || "" }))
        : []

      const result = await createActivity({
        title,
        mode,
        spot_name,
        starts_at,
        description: description || undefined,
        capacity: capacity ? parseInt(capacity, 10) : undefined,
        is_recurring: isRecurring,
        recurring_days: isRecurring ? selectedDays : [],
        recurring_schedule: recurringSchedule,
        location_private: location_private || undefined,
      })

      if (!result.success) {
        setError(result.error || "Error al crear actividad")
        return
      }

      router.push(`/activity/${result.activityId}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocurrio un error")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Label className="text-xs uppercase tracking-wider text-muted-foreground">
          Modo
        </Label>
        <div className="flex gap-2">
          <Button
            type="button"
            variant={mode === "OPEN" ? "default" : "outline"}
            className={`flex-1 h-10 text-xs uppercase tracking-wider ${mode === "OPEN" ? "" : "bg-transparent"}`}
            onClick={() => setMode("OPEN")}
          >
            Abierto
          </Button>
          <Button
            type="button"
            variant={mode === "STRUCTURED" ? "default" : "outline"}
            className={`flex-1 h-10 text-xs uppercase tracking-wider ${mode === "STRUCTURED" ? "" : "bg-transparent"}`}
            onClick={() => setMode("STRUCTURED")}
          >
            Estructurado
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="title" className="text-xs uppercase tracking-wider text-muted-foreground">
          Titulo
        </Label>
        <Input
          id="title"
          name="title"
          placeholder="Correr por la manana"
          required
          className="h-12 bg-card border-border text-foreground placeholder:text-muted-foreground"
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="spot_name" className="text-xs uppercase tracking-wider text-muted-foreground">
          Lugar
        </Label>
        <Input
          id="spot_name"
          name="spot_name"
          placeholder="Entrada del parque"
          required
          className="h-12 bg-card border-border text-foreground placeholder:text-muted-foreground"
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label className="text-xs uppercase tracking-wider text-muted-foreground">
          Frecuencia
        </Label>
        <div className="flex gap-2">
          <Button
            type="button"
            variant={!isRecurring ? "default" : "outline"}
            className={`flex-1 h-10 text-xs uppercase tracking-wider ${!isRecurring ? "" : "bg-transparent"}`}
            onClick={() => setIsRecurring(false)}
          >
            Una vez
          </Button>
          <Button
            type="button"
            variant={isRecurring ? "default" : "outline"}
            className={`flex-1 h-10 text-xs uppercase tracking-wider ${isRecurring ? "" : "bg-transparent"}`}
            onClick={() => setIsRecurring(true)}
          >
            Recurrente
          </Button>
        </div>
      </div>

      {isRecurring ? (
        <div className="flex flex-col gap-2">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">
            Dias de la semana
          </Label>
          <div className="flex gap-1.5">
            {WEEKDAYS.map((day) => (
              <button
                key={day.value}
                type="button"
                onClick={() => toggleDay(day.value)}
                className={`flex-1 h-10 text-xs uppercase tracking-wider border transition-colors ${
                  selectedDays.includes(day.value)
                    ? "bg-foreground text-background border-foreground"
                    : "bg-transparent text-muted-foreground border-border hover:border-foreground/50"
                }`}
              >
                {day.label}
              </button>
            ))}
          </div>
          {selectedDays.length > 0 && (
            <div className="flex flex-col gap-2 mt-2">
              <Label className="text-[10px] uppercase tracking-wider text-muted-foreground/70">
                Hora por dia
              </Label>
              {WEEKDAYS.filter((w) => selectedDays.includes(w.value)).map((day) => (
                <div key={day.value} className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground uppercase tracking-wider w-10 shrink-0">
                    {day.label}
                  </span>
                  <Input
                    type="time"
                    value={dayTimes[day.value] || ""}
                    onChange={(e) => updateDayTime(day.value, e.target.value)}
                    className="h-10 bg-card border-border text-foreground flex-1"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <Label htmlFor="starts_at" className="text-xs uppercase tracking-wider text-muted-foreground">
            Fecha y hora
          </Label>
          <Input
            id="starts_at"
            name="starts_at"
            type="datetime-local"
            required={!isRecurring}
            className="h-12 bg-card border-border text-foreground"
          />
        </div>
      )}

      <div className="flex flex-col gap-2">
        <Label htmlFor="location_private" className="text-xs uppercase tracking-wider text-muted-foreground">
          Ubicacion exacta (opcional)
        </Label>
        <Input
          id="location_private"
          name="location_private"
          placeholder="Ej: Av. Libertador 1234, Piso 3"
          className="h-12 bg-card border-border text-foreground placeholder:text-muted-foreground"
        />
        <p className="text-[10px] text-muted-foreground/60 leading-relaxed">
          Solo visible para miembros aprobados.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="description" className="text-xs uppercase tracking-wider text-muted-foreground">
          Descripcion (opcional)
        </Label>
        <Textarea
          id="description"
          name="description"
          placeholder="Que deben saber los participantes?"
          className="min-h-[100px] bg-card border-border text-foreground placeholder:text-muted-foreground resize-none"
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="capacity" className="text-xs uppercase tracking-wider text-muted-foreground">
          Capacidad (opcional)
        </Label>
        <Input
          id="capacity"
          name="capacity"
          type="number"
          min="1"
          placeholder="Dejar vacio para ilimitado"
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
        {isLoading ? "Creando..." : "Crear actividad"}
      </Button>
    </form>
  )
}
