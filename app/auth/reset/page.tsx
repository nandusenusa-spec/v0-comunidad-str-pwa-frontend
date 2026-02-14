"use client"

import React, { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"

export default function ResetPasswordPage() {
  const router = useRouter()
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (password !== confirmPassword) {
      setError("Las contrasenas no coinciden.")
      return
    }

    if (password.length < 6) {
      setError("La contrasena debe tener al menos 6 caracteres.")
      return
    }

    const supabase = createClient()
    setIsLoading(true)

    try {
      const { error } = await supabase.auth.updateUser({
        password,
      })
      if (error) throw error
      router.push("/")
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error desconocido"
      setError(msg)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="px-4 py-8 min-h-[calc(100vh-5rem)]">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wider mb-8 hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver
      </Link>

      <header className="mb-10">
        <p className="text-[10px] text-muted-foreground uppercase tracking-[0.3em] mb-2">
          ComunidadSTR
        </p>
        <h1 className="text-xl font-medium text-foreground tracking-tight">
          Nueva contrasena
        </h1>
        <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
          Ingresa tu nueva contrasena para recuperar el acceso a tu cuenta.
        </p>
      </header>

      <form onSubmit={handleReset} className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Label htmlFor="password" className="text-xs uppercase tracking-wider text-muted-foreground">
            Nueva contrasena
          </Label>
          <Input
            id="password"
            type="password"
            placeholder="Minimo 6 caracteres"
            required
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="h-12 bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.12)] text-foreground placeholder:text-muted-foreground rounded-lg"
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="confirm-password" className="text-xs uppercase tracking-wider text-muted-foreground">
            Confirmar contrasena
          </Label>
          <Input
            id="confirm-password"
            type="password"
            placeholder="Repeti tu contrasena"
            required
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="h-12 bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.12)] text-foreground placeholder:text-muted-foreground rounded-lg"
          />
        </div>

        {error && (
          <p className="text-xs text-destructive">{error}</p>
        )}

        <Button
          type="submit"
          className="w-full h-12 text-xs uppercase tracking-[0.2em] font-medium mt-1"
          disabled={isLoading}
        >
          {isLoading ? "Guardando..." : "Guardar contrasena"}
        </Button>
      </form>
    </div>
  )
}
