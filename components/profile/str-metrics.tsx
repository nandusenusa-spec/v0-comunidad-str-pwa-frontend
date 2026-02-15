"use client"

import { useEffect, useState } from "react"
import { getStats, calculateSTR, getAttendanceRate, getReliabilityLevel, type STRStats } from "@/lib/str-stats"

interface STRMetricsProps {
  serverEventsCompleted: number
  serverEventsJoined: number
}

export function STRMetrics({ serverEventsCompleted, serverEventsJoined }: STRMetricsProps) {
  const [stats, setStats] = useState<STRStats | null>(null)

  useEffect(() => {
    const local = getStats()
    const synced: STRStats = {
      ...local,
      eventsCompleted: Math.max(local.eventsCompleted, serverEventsCompleted),
      eventsJoined: Math.max(local.eventsJoined, serverEventsJoined),
    }
    setStats(synced)
  }, [serverEventsCompleted, serverEventsJoined])

  if (!stats) return null

  const score = calculateSTR(stats)
  const attendance = getAttendanceRate(stats)
  const reliability = getReliabilityLevel(stats)

  const reliabilityColors = {
    forming: "border-border text-muted-foreground",
    low: "border-destructive/30 text-destructive",
    medium: "border-[#FFBE0B]/30 text-[#FFBE0B]",
    high: "border-primary/30 text-primary",
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Stats card */}
      <div className="bg-card border border-border rounded-2xl p-5 flex flex-col gap-4">
        <div className="flex justify-between items-baseline">
          <span className="text-sm text-muted-foreground">STR semanal:</span>
          <span className="text-primary font-bold text-lg">{score}%</span>
        </div>
        <div className="flex justify-between items-baseline">
          <span className="text-sm text-muted-foreground">Promedio asistencia:</span>
          <span className="text-foreground font-bold">{attendance}%</span>
        </div>
        <div className="flex justify-between items-baseline">
          <span className="text-sm text-muted-foreground">Politica estricta:</span>
          <span className="text-foreground font-bold">{stats.lateCancels}%</span>
        </div>
        <div className="flex justify-between items-baseline">
          <span className="text-sm text-muted-foreground">Eventos completados:</span>
          <span className="text-foreground font-bold">{stats.eventsCompleted}</span>
        </div>
      </div>

      {/* Reliability badge */}
      <div className={`bg-card border rounded-2xl p-5 text-center ${reliabilityColors[reliability.color]}`}>
        <p className="text-base font-bold">
          {reliability.color === "forming" ? "Historial inicial" : `Confiabilidad: ${reliability.label}`}
        </p>
        <p className="text-xs text-muted-foreground mt-1.5">{reliability.description}</p>
      </div>
    </div>
  )
}
