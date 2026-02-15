"use client"

import { useState } from "react"
import { Pencil, Check, X } from "lucide-react"
import { isValidNickname, getIdentity, saveIdentity } from "@/lib/str-stats"

interface NicknameEditorProps {
  defaultNickname: string
}

export function NicknameEditor({ defaultNickname }: NicknameEditorProps) {
  const [editing, setEditing] = useState(false)
  const [nickname, setNickname] = useState(defaultNickname)
  const [draft, setDraft] = useState(defaultNickname)
  const [error, setError] = useState<string | null>(null)

  const handleSave = () => {
    const result = isValidNickname(draft)
    if (!result.valid) {
      setError(result.error || "Nickname invalido")
      return
    }
    setNickname(draft)
    saveIdentity({ nickname: draft })
    setEditing(false)
    setError(null)
  }

  const handleCancel = () => {
    setDraft(nickname)
    setEditing(false)
    setError(null)
  }

  if (!editing) {
    return (
      <button
        onClick={() => setEditing(true)}
        className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <span>@{nickname || "nickname"}</span>
        <Pencil className="w-3 h-3" />
      </button>
    )
  }

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="flex items-center gap-1.5">
        <span className="text-sm text-muted-foreground">@</span>
        <input
          type="text"
          value={draft}
          onChange={(e) => { setDraft(e.target.value.toLowerCase()); setError(null) }}
          className="bg-card border border-border rounded-lg px-2 py-1 text-sm text-foreground w-36 focus:outline-none focus:border-primary/50"
          autoFocus
          maxLength={20}
        />
        <button onClick={handleSave} className="text-primary hover:text-primary/80">
          <Check className="w-4 h-4" />
        </button>
        <button onClick={handleCancel} className="text-muted-foreground hover:text-foreground">
          <X className="w-4 h-4" />
        </button>
      </div>
      {error && <p className="text-[10px] text-destructive">{error}</p>}
    </div>
  )
}
