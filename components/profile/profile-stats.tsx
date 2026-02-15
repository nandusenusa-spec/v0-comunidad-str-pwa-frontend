"use client"

import { useEffect, useState } from "react"
import { getStats, calculateSTR, getAttendanceRate, type STRStats } from "@/lib/str-stats"

interface ProfileStatsProps {
  eventsCompleted: number
  eventsJoined: number
}

function StatCircle({ value, label, color }: { value: string; label: string; color: string }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className="w-16 h-16 rounded-full flex items-center justify-center text-lg font-bold border-2"
        style={{ borderColor: color, color }}
      >
        {value}
      </div>
      <span className="text-[10px] text-muted-foreground tracking-wide">{label}</span>
    </div>
  )
}

export function ProfileStats({ eventsCompleted, eventsJoined }: ProfileStatsProps) {
  const [stats, setStats] = useState<STRStats | null>(null)

  useEffect(() => {
    const local = getStats()
    const synced: STRStats = {
      ...local,
      eventsCompleted: Math.max(local.eventsCompleted, eventsCompleted),
      eventsJoined: Math.max(local.eventsJoined, eventsJoined),
    }
    setStats(synced)
  }, [eventsCompleted, eventsJoined])

  if (!stats) return null

  const str = calculateSTR(stats)
  const attendance = getAttendanceRate(stats)

  return (
    <div className="flex items-center justify-around">
      <StatCircle value={`${str}`} label="STR" color="#C6FF00" />
      <StatCircle value={`${attendance}`} label="Asistencia" color="#4CC9F0" />
      <StatCircle value={`${stats.eventsCompleted}`} label="Eventos" color="#FFBE0B" />
      <StatCircle value={`${stats.eventsJoined}`} label="Unidos" color="#A78BFA" />
    </div>
  )
}
