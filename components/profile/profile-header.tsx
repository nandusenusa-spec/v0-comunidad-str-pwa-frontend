"use client"

import { useEffect, useState } from "react"
import { AvatarUpload } from "./avatar-upload"
import { getIdentity, saveIdentity, type UserIdentity } from "@/lib/str-stats"

interface ProfileHeaderProps {
  displayName: string
  memberSince: string
}

export function ProfileHeader({ displayName, memberSince }: ProfileHeaderProps) {
  const [identity, setIdentity] = useState<UserIdentity | null>(null)

  useEffect(() => {
    const id = getIdentity()
    if (!id.nickname) {
      const defaultNick = displayName.toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 20) || "user"
      id.nickname = defaultNick
      saveIdentity(id)
    }
    setIdentity(id)
  }, [displayName])

  if (!identity) return null

  const initial = displayName.charAt(0).toUpperCase()

  return (
    <div className="flex flex-col items-center gap-4 py-2">
      <AvatarUpload
        initial={initial}
        defaultUrl={identity.avatarUrl}
        onAvatarChange={(url) => {
          saveIdentity({ avatarUrl: url })
          setIdentity((prev) => prev ? { ...prev, avatarUrl: url } : prev)
        }}
      />
      <h1 className="text-xl font-bold text-foreground">{displayName}</h1>
    </div>
  )
}
