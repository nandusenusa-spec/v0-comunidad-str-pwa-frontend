"use client"

import React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { createActivity } from "@/lib/actions"
import { CalendarDays, ChevronRight, Lock } from "lucide-react"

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

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-card border border-border rounded-2xl p-5 ${className}`}>
      {children}
    </div>
  )
}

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

  // Step 2 fields
  const [depositEnabled, setDepositEnabled] = useState(false)
  const [depositAmount, setDepositAmount] = useState(7)
  const [cancelPolicy, setCancelPolicy] = useState("strict")

  // Step 3 fields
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
    <div className="flex flex-col gap-5">
      {/* Progress steps */}
      <div className="flex items-center gap-1">
        {stepLabels.map((label, i) => (
          <div key={label} className="flex-1 flex flex-col gap-2">
            <div className={`h-0.5 rounded-full transition-colors ${i + 1 <= step ? "bg-primary" : "bg-border"}`} />
            <span className={`text-[10px] tracking-wider font-medium ${i + 1 <= step ? "text-foreground" : "text-muted-foreground"}`}>
              {i + 1} {label}
            </span>
          </div>
        ))}
      </div>

      {/* STEP 1: Information */}
      {step === 1 && (
        <div className="flex flex-col gap-5">
          {/* Card: Info principal */}
          <Card>
            <div className="flex flex-col gap-5">
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Titulo del evento"
                className="h-12 bg-background border-border rounded-xl text-foreground placeholder:text-muted-foreground"
              />

              <div className="flex gap-2">
                {MODES.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`flex-1 h-10 text-[11px] font-semibold uppercase tracking-wider rounded-lg border transition-all ${
                      mode === m
                        ? "bg-foreground text-background border-foreground"
                        : "bg-transparent text-muted-foreground border-border hover:border-muted-foreground/40"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>

              {/* Date/time row */}
              {!isRecurring && (
                <div className="flex items-center gap-3 bg-background border border-border rounded-xl px-4 h-12">
                  <CalendarDays className="w-4 h-4 text-muted-foreground shrink-0" />
                  <input
                    type="datetime-local"
                    value={startsAt}
                    onChange={(e) => setStartsAt(e.target.value)}
                    className="flex-1 bg-transparent text-sm text-foreground outline-none [color-scheme:dark]"
                  />
                  <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                </div>
              )}

              {isRecurring && (
                <div className="flex flex-col gap-3">
                  <div className="flex gap-1.5">
                    {WEEKDAYS.map((day) => (
                      <button
                        key={day.value}
                        type="button"
                        onClick={() => toggleDay(day.value)}
                        className={`flex-1 h-9 text-[10px] font-semibold rounded-lg border transition-all ${
                          selectedDays.includes(day.value)
                            ? "bg-foreground text-background border-foreground"
                            : "bg-transparent text-muted-foreground border-border"
                        }`}
                      >
                        {day.label}
                      </button>
                    ))}
                  </div>
                  {selectedDays.length > 0 && (
                    <div className="flex flex-col gap-2">
                      {WEEKDAYS.filter((w) => selectedDays.includes(w.value)).map((day) => (
                        <div key={day.value} className="flex items-center gap-3">
                          <span className="text-xs text-muted-foreground w-10 shrink-0">{day.label}</span>
                          <Input
                            type="time"
                            value={dayTimes[day.value] || ""}
                            onChange={(e) => setDayTimes((t) => ({ ...t, [day.value]: e.target.value }))}
                            className="h-10 bg-background border-border rounded-lg flex-1 [color-scheme:dark]"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsRecurring(false)}
                  className={`flex-1 h-10 text-xs font-medium rounded-lg border transition-all ${
                    !isRecurring ? "bg-foreground text-background border-foreground" : "bg-transparent text-muted-foreground border-border"
                  }`}
                >
                  Una vez
                </button>
                <button
                  type="button"
                  onClick={() => setIsRecurring(true)}
                  className={`flex-1 h-10 text-xs font-medium rounded-lg border transition-all ${
                    isRecurring ? "bg-foreground text-background border-foreground" : "bg-transparent text-muted-foreground border-border"
                  }`}
                >
                  Recurrente
                </button>
              </div>

              {/* Capacity row */}
              <div className="flex items-center justify-between bg-background border border-border rounded-xl px-4 h-12">
                <span className="text-sm text-muted-foreground">Cupo maximo</span>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="2"
                    max="30"
                    value={capacity}
                    onChange={(e) => setCapacity(e.target.value)}
                    placeholder="8"
                    className="w-12 bg-transparent text-sm text-foreground text-right outline-none"
                  />
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </div>
              </div>
            </div>
          </Card>

          {/* Card: Location */}
          <Card>
            <div className="flex flex-col gap-4">
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Ubicacion</p>
              <Input
                value={spotName}
                onChange={(e) => setSpotName(e.target.value)}
                placeholder="Nombre del lugar"
                className="h-12 bg-background border-border rounded-xl text-foreground placeholder:text-muted-foreground"
              />
              <div className="relative">
                <Input
                  value={locationPrivate}
                  onChange={(e) => setLocationPrivate(e.target.value)}
                  placeholder="Direccion exacta (privada)"
                  className="h-12 bg-background border-border rounded-xl text-foreground placeholder:text-muted-foreground pr-10"
                />
                <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
              </div>
              <p className="text-[10px] text-muted-foreground/50 leading-relaxed">Solo visible para miembros aprobados.</p>
            </div>
          </Card>

          {/* Card: Description */}
          <Card>
            <div className="flex flex-col gap-3">
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Descripcion</p>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Que deben saber los participantes?"
                className="min-h-[80px] bg-background border-border rounded-xl resize-none text-foreground placeholder:text-muted-foreground"
              />
            </div>
          </Card>
        </div>
      )}

      {/* STEP 2: Commitment */}
      {step === 2 && (
        <div className="flex flex-col gap-5">
          <Card>
            <div className="flex flex-col gap-5">
              <p className="text-base font-semibold text-foreground">Compromiso</p>

              {/* Deposit toggle */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded bg-primary/20 flex items-center justify-center shrink-0 mt-0.5">
                    {depositEnabled && <div className="w-3 h-3 rounded-sm bg-primary" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Activar deposito reembolsable</p>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                      Reduce ausencias en ~70%. El dinero se devuelve automaticamente tras check-in.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDepositEnabled(!depositEnabled)}
                  className={`w-12 h-7 rounded-full transition-colors relative shrink-0 ${
                    depositEnabled ? "bg-primary" : "bg-border"
                  }`}
                >
                  <span className={`absolute top-1 w-5 h-5 rounded-full bg-background transition-transform ${
                    depositEnabled ? "right-1" : "left-1"
                  }`} />
                </button>
              </div>

              {/* Amount selector */}
              {depositEnabled && (
                <div className="flex flex-col gap-3">
                  <div className="flex gap-2">
                    {[5, 7, 10].map((amount) => (
                      <button
                        key={amount}
                        type="button"
                        onClick={() => setDepositAmount(amount)}
                        className={`flex-1 h-11 text-sm font-semibold rounded-xl border transition-all ${
                          depositAmount === amount
                            ? "bg-foreground text-background border-foreground"
                            : "bg-transparent text-muted-foreground border-border hover:border-muted-foreground/40"
                        }`}
                      >
                        ${amount}
                      </button>
                    ))}
                  </div>
                  <p className="text-[10px] text-muted-foreground/50">Recomendado: $5-$10</p>
                </div>
              )}
            </div>
          </Card>

          {/* Cancellation policy */}
          <Card>
            <div className="flex flex-col gap-4">
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Politica de cancelacion</p>
              <div className="flex flex-col gap-3">
                {[
                  { value: "24h", label: "Cancelacion libre hasta 24 h" },
                  { value: "12h", label: "Cancelacion libre hasta 12 h" },
                  { value: "strict", label: "Politica estricta" },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    onClick={() => setCancelPolicy(opt.value)}
                    className="flex items-center gap-3 text-sm text-foreground cursor-pointer"
                  >
                    <span className={`w-4 h-4 rounded-full border shrink-0 flex items-center justify-center ${
                      cancelPolicy === opt.value ? "border-primary" : "border-muted-foreground/30"
                    }`}>
                      {cancelPolicy === opt.value && <span className="w-2 h-2 rounded-full bg-primary" />}
                    </span>
                    {opt.label}
                  </label>
                ))}
              </div>
              <p className="text-[10px] text-muted-foreground/50 leading-relaxed">
                Las cancelaciones tardias impactan tu porcentaje de confiabilidad visible.
              </p>
            </div>
          </Card>
        </div>
      )}

      {/* STEP 3: Publish */}
      {step === 3 && (
        <div className="flex flex-col gap-5">
          <Card>
            <p className="text-base font-semibold text-foreground mb-4">Visibilidad</p>
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded border border-muted-foreground/30 flex items-center justify-center shrink-0 mt-0.5">
                  {boostEnabled && <div className="w-3 h-3 rounded-sm bg-primary" />}
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">Destacar este evento (Boost)</p>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                    Mayor visibilidad en tu zona
                  </p>
                  {boostEnabled && (
                    <p className="text-[10px] text-primary mt-1">Evento patrocinado</p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBoostEnabled(!boostEnabled)}
                className={`w-12 h-7 rounded-full transition-colors relative shrink-0 ${
                  boostEnabled ? "bg-primary" : "bg-border"
                }`}
              >
                <span className={`absolute top-1 w-5 h-5 rounded-full bg-background transition-transform ${
                  boostEnabled ? "right-1" : "left-1"
                }`} />
              </button>
            </div>
          </Card>

          {/* Summary */}
          <Card>
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium mb-4">Resumen</p>
            <div className="flex flex-col gap-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Titulo</span>
                <span className="text-foreground font-medium text-right max-w-[60%] truncate">{title || "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tipo</span>
                <span className="text-foreground font-medium">{mode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Lugar</span>
                <span className="text-foreground font-medium text-right max-w-[60%] truncate">{spotName || "-"}</span>
              </div>
              {capacity && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Cupo</span>
                  <span className="text-foreground font-medium">{capacity}</span>
                </div>
              )}
              {depositEnabled && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Deposito</span>
                  <span className="text-primary font-semibold">${depositAmount}</span>
                </div>
              )}
            </div>
          </Card>
        </div>
      )}

      {error && (
        <p className="text-xs text-destructive px-1">{error}</p>
      )}

      {/* Navigation buttons */}
      <div className="flex gap-3 mt-2 pb-4">
        {step > 1 && (
          <Button type="button" variant="outline" onClick={goBack} className="flex-1 h-12 rounded-xl bg-transparent border-border text-foreground">
            Atras
          </Button>
        )}
        {step < 3 ? (
          <Button type="button" onClick={goNext} className="flex-1 h-12 rounded-xl bg-foreground text-background hover:bg-foreground/90 font-medium">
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
