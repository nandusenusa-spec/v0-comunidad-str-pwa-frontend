"use client"

import { useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface CheckinActivity {
  checkin_date: string | null
}

interface ProfileCalendarProps {
  checkins: CheckinActivity[]
}

export function ProfileCalendar({ checkins }: ProfileCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date())

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const startDayOfWeek = (firstDay.getDay() + 6) % 7 // Monday = 0

  const daysInMonth = lastDay.getDate()
  const today = new Date()

  // Collect checkin dates for this month
  const checkinDays = new Set<number>()
  checkins.forEach((c) => {
    if (!c.checkin_date) return
    const d = new Date(c.checkin_date)
    if (d.getFullYear() === year && d.getMonth() === month) {
      checkinDays.add(d.getDate())
    }
  })

  const monthLabel = currentDate.toLocaleDateString("es-ES", { month: "long", year: "numeric" })
  const dayLabels = ["L", "M", "M", "J", "V", "S", "D"]

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1))
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1))

  // Build grid cells
  const cells: (number | null)[] = []
  for (let i = 0; i < startDayOfWeek; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)

  const isToday = (day: number) =>
    day === today.getDate() && month === today.getMonth() && year === today.getFullYear()

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-bold text-foreground">Historial</h2>
        <div className="flex items-center gap-4">
          <button onClick={prevMonth} className="text-muted-foreground hover:text-foreground transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-sm text-muted-foreground capitalize w-32 text-center">{monthLabel}</span>
          <button onClick={nextMonth} className="text-muted-foreground hover:text-foreground transition-colors">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Day labels */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {dayLabels.map((label, i) => (
          <div key={i} className="text-center text-[10px] text-muted-foreground font-medium py-1">
            {label}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, i) => (
          <div
            key={i}
            className={
              day === null
                ? "h-9"
                : isToday(day)
                ? "h-9 flex items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold"
                : checkinDays.has(day)
                ? "h-9 flex items-center justify-center rounded-full bg-primary/20 text-primary text-sm font-medium"
                : "h-9 flex items-center justify-center text-sm text-muted-foreground"
            }
          >
            {day}
          </div>
        ))}
      </div>

      {/* Footer message */}
      {checkinDays.size === 0 && (
        <p className="text-xs text-muted-foreground text-center mt-4">
          Sin check-ins este mes
        </p>
      )}
    </div>
  )
}
