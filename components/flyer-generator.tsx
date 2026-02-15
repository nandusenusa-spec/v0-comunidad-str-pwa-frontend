"use client"

import { useState } from "react"

interface FlyerGeneratorProps {
  title: string
  date: string
  locationLabel: string
  mode: string
  organizer?: string
}

export function FlyerGenerator({ title, date, locationLabel, mode, organizer }: FlyerGeneratorProps) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [flyerUrl, setFlyerUrl] = useState<string | null>(null)
  const [flyerBase64, setFlyerBase64] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleGenerate = async () => {
    setIsGenerating(true)
    setError(null)
    setFlyerUrl(null)
    setFlyerBase64(null)

    try {
      const res = await fetch("/api/flyer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          date,
          location_label: locationLabel,
          mode,
          organizer: organizer || "ComunidadSTR",
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || "Error generando flyer")
        return
      }

      if (data.image_url) {
        setFlyerUrl(data.image_url)
      } else if (data.base64_png) {
        setFlyerBase64(data.base64_png)
      } else {
        setError("Respuesta inesperada del servidor")
      }
    } catch {
      setError("Error de conexion")
    } finally {
      setIsGenerating(false)
    }
  }

  const handleDownload = () => {
    if (flyerBase64) {
      const link = document.createElement("a")
      link.href = `data:image/png;base64,${flyerBase64}`
      link.download = `flyer-${title.toLowerCase().replace(/\s+/g, "-")}.png`
      link.click()
    }
  }

  const handleCopyLink = async () => {
    if (flyerUrl) {
      await navigator.clipboard.writeText(flyerUrl)
    }
  }

  const imageSrc = flyerUrl || (flyerBase64 ? `data:image/png;base64,${flyerBase64}` : null)

  return (
    <div className="flex flex-col gap-3">
      {/* Generate button */}
      {!imageSrc && (
        <button
          type="button"
          onClick={handleGenerate}
          disabled={isGenerating}
          className="w-full h-10 flex items-center justify-center gap-2 border border-[rgba(255,255,255,0.15)] text-foreground hover:border-primary hover:text-primary transition-colors text-[10px] uppercase tracking-[0.2em] rounded disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isGenerating ? (
            <>
              <span className="inline-block w-3 h-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              Generando flyer...
            </>
          ) : (
            "Generar flyer IA"
          )}
        </button>
      )}

      {/* Error */}
      {error && (
        <p className="text-[11px] text-destructive text-center">{error}</p>
      )}

      {/* Preview */}
      {imageSrc && (
        <div className="flex flex-col gap-3 border border-[rgba(255,255,255,0.12)] rounded-lg p-3 bg-[rgba(255,255,255,0.03)]">
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest">
            Flyer del evento
          </p>
          <img
            src={imageSrc}
            alt={`Flyer para ${title}`}
            className="w-full rounded"
            crossOrigin="anonymous"
          />
          <div className="flex gap-2">
            {flyerUrl && (
              <button
                type="button"
                onClick={handleCopyLink}
                className="flex-1 h-9 flex items-center justify-center border border-[rgba(255,255,255,0.15)] text-foreground hover:border-primary hover:text-primary transition-colors text-[10px] uppercase tracking-[0.15em] rounded"
              >
                Copiar link
              </button>
            )}
            {flyerBase64 && (
              <button
                type="button"
                onClick={handleDownload}
                className="flex-1 h-9 flex items-center justify-center border border-[rgba(255,255,255,0.15)] text-foreground hover:border-primary hover:text-primary transition-colors text-[10px] uppercase tracking-[0.15em] rounded"
              >
                Descargar
              </button>
            )}
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isGenerating}
              className="h-9 px-4 flex items-center justify-center border border-[rgba(255,255,255,0.15)] text-muted-foreground hover:text-foreground transition-colors text-[10px] uppercase tracking-[0.15em] rounded disabled:opacity-50"
            >
              {isGenerating ? "..." : "Regenerar"}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
