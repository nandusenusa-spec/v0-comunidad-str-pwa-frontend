"use client"

import { useEffect, useState } from "react"
import { AvatarUpload } from "./avatar-upload"
import { NicknameEditor } from "./nickname-editor"
import { getIdentity, saveIdentity, type UserIdentity } from "@/lib/str-stats"

interface ProfileHeaderProps {
  displayName: string
  memberSince: string
}

export function ProfileHeader({ displayName, memberSince }: ProfileHeaderProps) {
  const [identity, setIdentity] = useState<UserIdentity | null>(null)

  useEffect(() => {
    const id = getIdentity()
    // Initialize nickname from displayName if empty
    if (!id.nickname) {
      const defaultNick = displayName.toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 20) || "user"
      id.nickname = defaultNick
      saveIdentity(id)
    }
    setIdentity(id)
  }, [displayName])

  if (!identity) return null

  const initial = displayName.charAt(0).toUpperCase()
  const formattedDate = new Date(memberSince).toLocaleDateString("es-AR", { month: "short", year: "numeric" })

  return (
    <div className="flex flex-col items-center gap-3">
      <AvatarUpload
        initial={initial}
        defaultUrl={identity.avatarUrl}
        onAvatarChange={(url) => {
          saveIdentity({ avatarUrl: url })
          setIdentity((prev) => prev ? { ...prev, avatarUrl: url } : prev)
        }}
      />
      <div className="text-center">
        <h1 className="text-xl font-semibold text-foreground">{displayName}</h1>
        <NicknameEditor defaultNickname={identity.nickname} />
        {identity.city && (
          <p className="text-xs text-muted-foreground mt-1">{identity.city}</p>
        )}
        {identity.sports.length > 0 && (
          <p className="text-xs text-muted-foreground mt-0.5">
            {identity.sports.join(" · ")}
          </p>
        )}
        <p className="text-[10px] text-muted-foreground/60 mt-2 uppercase tracking-wider">
          Miembro desde {formattedDate}
        </p>
      </div>
    </div>
  )
}
