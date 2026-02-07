"use client"

import { useState } from "react"
import { Share2, Check } from "lucide-react"

interface ShareButtonProps {
  activityId: string
  title: string
}

export function ShareButton({ activityId, title }: ShareButtonProps) {
  const [copied, setCopied] = useState(false)

  const handleShare = async () => {
    const url = `${window.location.origin}/activity/${activityId}?ref=share`
    const shareData = {
      title: `${title} — ComunidadSTR`,
      text: `Unite a "${title}" en ComunidadSTR`,
      url,
    }

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share(shareData)
        return
      } catch {
        // User cancelled or API unavailable -- fall through to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      className="w-full h-10 flex items-center justify-center gap-2 border border-border text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors text-[10px] uppercase tracking-[0.2em]"
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5" />
          Link copiado
        </>
      ) : (
        <>
          <Share2 className="w-3.5 h-3.5" />
          Compartir
        </>
      )}
    </button>
  )
}
