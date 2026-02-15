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
    // Sync with real server data when available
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
    forming: "bg-muted border-border text-muted-foreground",
    low: "bg-destructive/10 border-destructive/20 text-destructive",
    medium: "bg-[#FFBE0B]/10 border-[#FFBE0B]/20 text-[#FFBE0B]",
    high: "bg-primary/10 border-primary/20 text-primary",
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Stats card */}
      <div className="bg-card border border-border rounded-xl p-5 flex flex-col gap-3">
        <div className="flex justify-between items-center text-sm">
          <span className="text-muted-foreground">STR Score</span>
          <span className="text-primary font-semibold text-lg">{score}</span>
        </div>
        <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-500"
            style={{ width: `${Math.min(score, 100)}%` }}
          />
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Asistencia</span>
          <span className="text-foreground font-medium">{attendance}%</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Eventos completados</span>
          <span className="text-foreground font-medium">{stats.eventsCompleted}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Eventos creados</span>
          <span className="text-foreground font-medium">{stats.eventsCreated}</span>
        </div>
        {stats.lateCancels > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Cancelaciones tardias</span>
            <span className="text-destructive font-medium">{stats.lateCancels}</span>
          </div>
        )}
      </div>

      {/* Reliability badge */}
      <div className={`border rounded-xl p-4 text-center ${reliabilityColors[reliability.color]}`}>
        <p className="text-sm font-semibold">
          {reliability.color === "forming" ? "Historial inicial" : `Confiabilidad: ${reliability.label}`}
        </p>
        <p className="text-xs opacity-70 mt-1">{reliability.description}</p>
      </div>
    </div>
  )
}
