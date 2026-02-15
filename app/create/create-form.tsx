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

const MODES = ["OPEN", "STRUCTURED", "COMPETITIVE"] as const
type Mode = (typeof MODES)[number]

export function CreateActivityForm() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Step 1 fields
  const [title, setTitle] = useState("")
  const [mode, setMode] = useState<Mode>("OPEN")
  const [spotName, setSpotName] = useState("")
  const [locationPrivate, setLocationPrivate] = useState("")
  const [description, setDescription] = useState("")
  const [capacity, setCapacity] = useState("")
  const [isRecurring, setIsRecurring] = useState(false)
  const [selectedDays, setSelectedDays] = useState<string[]>([])
  const [dayTimes, setDayTimes] = useState<Record<string, string>>({})
  const [startsAt, setStartsAt] = useState("")

  // Step 2 fields (commitment)
  const [depositEnabled, setDepositEnabled] = useState(false)
  const [depositAmount, setDepositAmount] = useState(7)

  // Step 3 fields (visibility)
  const [boostEnabled, setBoostEnabled] = useState(false)

  const toggleDay = (day: string) => {
    setSelectedDays((prev) => {
      if (prev.includes(day)) {
        setDayTimes((t) => { const next = { ...t }; delete next[day]; return next })
        return prev.filter((d) => d !== day)
      }
      const existingTime = Object.values(dayTimes)[0] || ""
      setDayTimes((t) => ({ ...t, [day]: existingTime }))
      return [...prev, day]
    })
  }

  const validateStep1 = () => {
    if (!title.trim()) { setError("Titulo requerido."); return false }
    if (!spotName.trim()) { setError("Lugar requerido."); return false }
    if (isRecurring && selectedDays.length === 0) { setError("Selecciona al menos un dia."); return false }
    if (isRecurring && selectedDays.some((d) => !dayTimes[d])) { setError("Completa la hora para cada dia."); return false }
    if (!isRecurring && !startsAt) { setError("Selecciona fecha y hora."); return false }
    if (!isRecurring && new Date(startsAt) <= new Date()) { setError("La fecha debe ser futura."); return false }
    setError(null)
    return true
  }

  const goNext = () => {
    if (step === 1 && !validateStep1()) return
    setError(null)
    setStep((s) => Math.min(s + 1, 3))
  }

  const goBack = () => {
    setError(null)
    setStep((s) => Math.max(s - 1, 1))
  }

  const handleSubmit = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const starts_at = isRecurring ? new Date().toISOString() : new Date(startsAt).toISOString()
      const recurringSchedule = isRecurring ? selectedDays.map((d) => ({ day: d, time: dayTimes[d] || "" })) : []

      const result = await createActivity({
        title,
        mode,
        spot_name: spotName,
        starts_at,
        description: description || undefined,
        capacity: capacity ? parseInt(capacity, 10) : undefined,
        is_recurring: isRecurring,
        recurring_days: isRecurring ? selectedDays : [],
        recurring_schedule: recurringSchedule,
        location_private: locationPrivate || undefined,
      })

      if (!result.success) { setError(result.error || "Error al crear actividad"); return }
      router.push(`/activity/${result.activityId}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocurrio un error")
    } finally {
      setIsLoading(false)
    }
  }

  const stepLabels = ["Informacion", "Compromiso", "Publicar"]

  return (
    <div className="flex flex-col gap-6">
      {/* Progress steps */}
      <div className="flex items-center gap-1">
        {stepLabels.map((label, i) => (
          <div key={label} className="flex-1 flex flex-col gap-2">
            <div className={`h-1 rounded-full transition-colors ${i + 1 <= step ? "bg-primary" : "bg-border"}`} />
            <span className={`text-[10px] tracking-wider font-medium ${i + 1 <= step ? "text-foreground" : "text-muted-foreground"}`}>
              {i + 1} {label}
            </span>
          </div>
        ))}
      </div>

      {/* STEP 1: Information */}
      {step === 1 && (
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <Label className="text-xs text-muted-foreground font-medium">Titulo del evento</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Titulo del evento" className="h-12 bg-card border-border rounded-xl" />
          </div>

          <div className="flex flex-col gap-2">
            <Label className="text-xs text-muted-foreground font-medium">Tipo</Label>
            <div className="flex gap-2">
              {MODES.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`flex-1 h-10 text-xs font-semibold uppercase tracking-wider rounded-lg border transition-colors ${mode === m ? "bg-foreground text-background border-foreground" : "bg-transparent text-muted-foreground border-border hover:border-muted-foreground/40"}`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label className="text-xs text-muted-foreground font-medium">Frecuencia</Label>
            <div className="flex gap-2">
              <button type="button" onClick={() => setIsRecurring(false)} className={`flex-1 h-10 text-xs font-semibold rounded-lg border transition-colors ${!isRecurring ? "bg-foreground text-background border-foreground" : "bg-transparent text-muted-foreground border-border"}`}>
                Una vez
              </button>
              <button type="button" onClick={() => setIsRecurring(true)} className={`flex-1 h-10 text-xs font-semibold rounded-lg border transition-colors ${isRecurring ? "bg-foreground text-background border-foreground" : "bg-transparent text-muted-foreground border-border"}`}>
                Recurrente
              </button>
            </div>
          </div>

          {isRecurring ? (
            <div className="flex flex-col gap-3">
              <div className="flex gap-1.5">
                {WEEKDAYS.map((day) => (
                  <button key={day.value} type="button" onClick={() => toggleDay(day.value)} className={`flex-1 h-10 text-[11px] font-semibold rounded-lg border transition-colors ${selectedDays.includes(day.value) ? "bg-foreground text-background border-foreground" : "bg-transparent text-muted-foreground border-border"}`}>
                    {day.label}
                  </button>
                ))}
              </div>
              {selectedDays.length > 0 && (
                <div className="flex flex-col gap-2">
                  {WEEKDAYS.filter((w) => selectedDays.includes(w.value)).map((day) => (
                    <div key={day.value} className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground w-10 shrink-0">{day.label}</span>
                      <Input type="time" value={dayTimes[day.value] || ""} onChange={(e) => setDayTimes((t) => ({ ...t, [day.value]: e.target.value }))} className="h-10 bg-card border-border rounded-lg flex-1" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <Label className="text-xs text-muted-foreground font-medium">Fecha y hora</Label>
              <Input type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} className="h-12 bg-card border-border rounded-xl" />
            </div>
          )}

          <div className="flex flex-col gap-2">
            <Label className="text-xs text-muted-foreground font-medium">Cupo maximo</Label>
            <Input type="number" min="2" max="30" value={capacity} onChange={(e) => setCapacity(e.target.value)} placeholder="8" className="h-12 bg-card border-border rounded-xl" />
          </div>

          <div className="flex flex-col gap-2">
            <Label className="text-xs text-muted-foreground font-medium">Lugar</Label>
            <Input value={spotName} onChange={(e) => setSpotName(e.target.value)} placeholder="Nombre del lugar" className="h-12 bg-card border-border rounded-xl" />
          </div>

          <div className="flex flex-col gap-2">
            <Label className="text-xs text-muted-foreground font-medium">Ubicacion exacta (opcional)</Label>
            <Input value={locationPrivate} onChange={(e) => setLocationPrivate(e.target.value)} placeholder="Av. Libertador 1234, Piso 3" className="h-12 bg-card border-border rounded-xl" />
            <p className="text-[10px] text-muted-foreground/60">Solo visible para miembros aprobados.</p>
          </div>

          <div className="flex flex-col gap-2">
            <Label className="text-xs text-muted-foreground font-medium">Descripcion (opcional)</Label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Que deben saber los participantes?" className="min-h-[80px] bg-card border-border rounded-xl resize-none" />
          </div>
        </div>
      )}

      {/* STEP 2: Commitment */}
      {step === 2 && (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">Activar deposito reembolsable</p>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  Reduce ausencias en ~70%. El dinero se devuelve automaticamente tras check-in.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDepositEnabled(!depositEnabled)}
                className={`w-12 h-7 rounded-full transition-colors relative shrink-0 ${depositEnabled ? "bg-primary" : "bg-border"}`}
              >
                <span className={`absolute top-1 w-5 h-5 rounded-full bg-background transition-transform ${depositEnabled ? "right-1" : "left-1"}`} />
              </button>
            </div>

            {depositEnabled && (
              <div className="flex flex-col gap-3 pl-0">
                <div className="flex gap-2">
                  {[5, 7, 10].map((amount) => (
                    <button
                      key={amount}
                      type="button"
                      onClick={() => setDepositAmount(amount)}
                      className={`flex-1 h-10 text-sm font-semibold rounded-lg border transition-colors ${depositAmount === amount ? "bg-foreground text-background border-foreground" : "bg-transparent text-muted-foreground border-border"}`}
                    >
                      ${amount}
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-muted-foreground/60">Recomendado: $5-$10</p>
              </div>
            )}
          </div>

          <div className="border-t border-border pt-6">
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-3">Politica de cancelacion</p>
            <div className="flex flex-col gap-3">
              {[
                { value: "24h", label: "Cancelacion libre hasta 24 h" },
                { value: "12h", label: "Cancelacion libre hasta 12 h" },
                { value: "strict", label: "Politica estricta" },
              ].map((opt) => (
                <label key={opt.value} className="flex items-center gap-3 text-sm text-foreground cursor-pointer">
                  <span className="w-4 h-4 rounded-full border border-border shrink-0 flex items-center justify-center">
                    <span className="w-2 h-2 rounded-full bg-primary" />
                  </span>
                  {opt.label}
                </label>
              ))}
            </div>
            <p className="text-[10px] text-muted-foreground/60 mt-3 leading-relaxed">
              Las cancelaciones tardias impactan tu porcentaje de confiabilidad visible.
            </p>
          </div>
        </div>
      )}

      {/* STEP 3: Publish */}
      {step === 3 && (
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">Destacar este evento (Boost)</p>
              <p className="text-xs text-muted-foreground mt-1">Mayor visibilidad en tu zona</p>
            </div>
            <button
              type="button"
              onClick={() => setBoostEnabled(!boostEnabled)}
              className={`w-12 h-7 rounded-full transition-colors relative shrink-0 ${boostEnabled ? "bg-primary" : "bg-border"}`}
            >
              <span className={`absolute top-1 w-5 h-5 rounded-full bg-background transition-transform ${boostEnabled ? "right-1" : "left-1"}`} />
            </button>
          </div>

          {/* Summary */}
          <div className="bg-card border border-border rounded-xl p-5 flex flex-col gap-3">
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Resumen</p>
            <div className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Titulo</span><span className="text-foreground font-medium">{title || "-"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Tipo</span><span className="text-foreground font-medium">{mode}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Lugar</span><span className="text-foreground font-medium">{spotName || "-"}</span></div>
              {capacity && <div className="flex justify-between"><span className="text-muted-foreground">Cupo</span><span className="text-foreground font-medium">{capacity}</span></div>}
              {depositEnabled && <div className="flex justify-between"><span className="text-muted-foreground">Deposito</span><span className="text-primary font-medium">${depositAmount}</span></div>}
            </div>
          </div>
        </div>
      )}

      {error && (
        <p className="text-xs text-destructive">{error}</p>
      )}

      {/* Navigation buttons */}
      <div className="flex gap-3 mt-2">
        {step > 1 && (
          <Button type="button" variant="outline" onClick={goBack} className="flex-1 h-12 rounded-xl bg-transparent">
            Atras
          </Button>
        )}
        {step < 3 ? (
          <Button type="button" onClick={goNext} className="flex-1 h-12 rounded-xl bg-foreground text-background hover:bg-foreground/90">
            Siguiente
          </Button>
        ) : (
          <Button type="button" onClick={handleSubmit} disabled={isLoading} className="flex-1 h-12 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 font-semibold">
            {isLoading ? "Creando..." : "Crear actividad"}
          </Button>
        )}
      </div>
    </div>
  )
}
