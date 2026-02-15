"use client"

import { useState, useRef } from "react"
import { Camera } from "lucide-react"

interface AvatarUploadProps {
  initial: string
  onAvatarChange?: (url: string) => void
  defaultUrl?: string | null
}

export function AvatarUpload({ initial, onAvatarChange, defaultUrl }: AvatarUploadProps) {
  const [avatarUrl, setAvatarUrl] = useState<string | null>(defaultUrl || null)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    setAvatarUrl(url)
    onAvatarChange?.(url)
  }

  return (
    <button
      type="button"
      onClick={() => fileRef.current?.click()}
      className="relative group"
    >
      <div className="w-24 h-24 rounded-full overflow-hidden bg-card border-2 border-border flex items-center justify-center">
        {avatarUrl ? (
          <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
        ) : (
          <span className="text-3xl font-semibold text-foreground">{initial}</span>
        )}
      </div>
      <div className="absolute inset-0 rounded-full bg-background/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
        <Camera className="w-5 h-5 text-foreground" />
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFile}
      />
    </button>
  )
}
