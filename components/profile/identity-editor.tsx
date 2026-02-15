"use client"

import { useEffect, useState } from "react"
import { getIdentity, saveIdentity } from "@/lib/str-stats"
import { MapPin, Plus, X } from "lucide-react"

const SPORT_SUGGESTIONS = ["Padel", "Surf", "Gym", "Running", "Futbol", "Tenis", "Basket", "Yoga", "CrossFit", "Natacion"]

export function IdentityEditor() {
  const [city, setCity] = useState("")
  const [sports, setSports] = useState<string[]>([])
  const [editingCity, setEditingCity] = useState(false)
  const [showSports, setShowSports] = useState(false)

  useEffect(() => {
    const id = getIdentity()
    setCity(id.city)
    setSports(id.sports)
  }, [])

  const saveCity = (value: string) => {
    setCity(value)
    saveIdentity({ city: value })
    setEditingCity(false)
  }

  const toggleSport = (sport: string) => {
    const updated = sports.includes(sport)
      ? sports.filter((s) => s !== sport)
      : [...sports, sport]
    setSports(updated)
    saveIdentity({ sports: updated })
  }

  return (
    <div className="bg-card border border-border rounded-xl p-5 flex flex-col gap-4">
      <h3 className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Informacion</h3>

      {/* City */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm">
          <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
          {editingCity ? (
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              onBlur={() => saveCity(city)}
              onKeyDown={(e) => e.key === "Enter" && saveCity(city)}
              className="bg-transparent border-b border-border text-foreground text-sm focus:outline-none focus:border-primary/50 w-40"
              placeholder="Tu ciudad"
              autoFocus
            />
          ) : (
            <button onClick={() => setEditingCity(true)} className="text-foreground hover:text-primary transition-colors">
              {city || "Agregar ciudad"}
            </button>
          )}
        </div>
      </div>

      {/* Sports */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-muted-foreground">Deportes</span>
          <button onClick={() => setShowSports(!showSports)} className="text-muted-foreground hover:text-foreground">
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {sports.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-2">
            {sports.map((sport) => (
              <span
                key={sport}
                className="inline-flex items-center gap-1 text-xs bg-primary/10 text-primary px-2.5 py-1 rounded-lg"
              >
                {sport}
                <button onClick={() => toggleSport(sport)}>
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        {showSports && (
          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border">
            {SPORT_SUGGESTIONS.filter((s) => !sports.includes(s)).map((sport) => (
              <button
                key={sport}
                onClick={() => toggleSport(sport)}
                className="text-xs text-muted-foreground border border-border px-2.5 py-1 rounded-lg hover:border-primary/30 hover:text-foreground transition-colors"
              >
                {sport}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
