"use client"

import React from "react"

import { useState, useMemo } from "react"
import { Search, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { ActivityCard } from "@/components/activity-card"
import type { Activity } from "@/lib/types"

const SUGGESTIONS = [
  "Eventos locales gratis esta semana",
  "Entrenamiento al aire libre",
  "Running / 5k",
  "Surf trip",
  "Gimnasio cerca",
  "Futbol",
]

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
}

function matchesQuery(activity: Activity, query: string): boolean {
  if (!query) return true
  const q = normalize(query)
  const fields = [
    activity.title,
    activity.spot_name,
    activity.description || "",
  ]
  return fields.some((f) => normalize(f).includes(q))
}

interface ActivitySearchProps {
  activities: Activity[]
  hasUser: boolean
}

export function ActivitySearch({ activities, hasUser }: ActivitySearchProps) {
  const [query, setQuery] = useState("")
  const [activeQuery, setActiveQuery] = useState("")

  const filtered = useMemo(
    () => activities.filter((a) => matchesQuery(a, activeQuery)),
    [activities, activeQuery],
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setActiveQuery(query)
  }

  const handleChipClick = (suggestion: string) => {
    setQuery(suggestion)
    setActiveQuery(suggestion)
  }

  const handleClear = () => {
    setQuery("")
    setActiveQuery("")
  }

  return (
    <div className="flex flex-col gap-4">
      <form onSubmit={handleSubmit} className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar actividades..."
          className="h-11 pl-10 pr-9 bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.12)] text-foreground placeholder:text-muted-foreground rounded-lg"
        />
        {query && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Limpiar busqueda"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </form>

      {!activeQuery && (
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => handleChipClick(s)}
              className="px-3 py-1.5 text-[11px] text-muted-foreground border border-[rgba(255,255,255,0.12)] hover:border-[#C6FF00]/40 hover:text-foreground transition-colors tracking-wide rounded"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {activeQuery && (
        <div className="flex items-center gap-2">
          <p className="text-[11px] text-muted-foreground tracking-wide">
            {filtered.length === 0
              ? "Sin resultados para"
              : `${filtered.length} resultado${filtered.length !== 1 ? "s" : ""} para`}
          </p>
          <span className="text-[11px] text-foreground font-medium">{`"${activeQuery}"`}</span>
          <button
            type="button"
            onClick={handleClear}
            className="text-[10px] text-muted-foreground hover:text-foreground underline underline-offset-2 ml-auto"
          >
            Limpiar
          </button>
        </div>
      )}

      {filtered.length === 0 && activeQuery ? (
        <div className="text-center py-12 border border-[rgba(255,255,255,0.1)] bg-[rgba(255,255,255,0.03)] rounded-lg">
          <p className="text-sm text-muted-foreground mb-2">No encontramos actividades</p>
          <p className="text-xs text-muted-foreground/60">Proba con otro termino de busqueda</p>
        </div>
      ) : filtered.length === 0 && !activeQuery ? (
        <div className="text-center py-12 border border-[rgba(255,255,255,0.1)] bg-[rgba(255,255,255,0.03)] rounded-lg">
          <p className="text-sm text-muted-foreground mb-4">Aun no hay actividades</p>
          {hasUser && (
            <p className="text-xs text-muted-foreground">Se el primero en crear una</p>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((activity) => (
            <ActivityCard key={activity.id} activity={activity} />
          ))}
        </div>
      )}
    </div>
  )
}
