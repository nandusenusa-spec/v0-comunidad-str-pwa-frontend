interface ProfilePreviewProps {
  name?: string
  verified?: boolean
  strScore?: number
  avgAttendance?: number
  eventsCompleted?: number
  cancellations?: number
  trustScore?: number
  verifiedAttendances?: number
}

const MOCK_PROFILE: ProfilePreviewProps = {
  name: "Fernando S.",
  verified: true,
  strScore: 87,
  avgAttendance: 24.6,
  eventsCompleted: 38,
  cancellations: 1,
  trustScore: 4.8,
  verifiedAttendances: 42,
}

export function ProfilePreview(props: Partial<ProfilePreviewProps>) {
  const p = { ...MOCK_PROFILE, ...props }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[rgba(255,255,255,0.1)] flex items-center justify-center text-sm font-semibold text-foreground">
            {p.name?.charAt(0) || "?"}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-foreground">{p.name}</span>
              {p.verified && (
                <span className="text-[9px] font-medium text-primary uppercase tracking-wider">Verificado</span>
              )}
            </div>
            <p className="text-[11px] text-muted-foreground uppercase tracking-wider">
              Organizador verificado
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">STR Score</p>
          <p className="text-2xl font-bold text-primary font-mono">{p.strScore}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.1)] p-3 flex flex-col gap-1">
          <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Asistencia</span>
          <span className="text-lg font-bold text-foreground font-mono">{p.avgAttendance}</span>
        </div>
        <div className="bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.1)] p-3 flex flex-col gap-1">
          <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Completados</span>
          <span className="text-lg font-bold text-foreground font-mono">{p.eventsCompleted}</span>
        </div>
        <div className="bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.1)] p-3 flex flex-col gap-1">
          <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Cancelaciones</span>
          <span className="text-lg font-bold text-foreground font-mono">{p.cancellations}</span>
        </div>
      </div>

      <div className="bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.1)] p-3 flex items-center justify-between">
        <div>
          <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Confianza</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-xl font-bold text-primary font-mono">{p.trustScore}</span>
            <span className="text-xs text-muted-foreground font-mono">/ 5</span>
          </div>
        </div>
        <span className="text-[11px] text-muted-foreground">
          Basado en <span className="text-foreground font-medium">{p.verifiedAttendances}</span> asistencias verificadas
        </span>
      </div>
    </section>
  )
}
