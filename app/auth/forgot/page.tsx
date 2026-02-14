"use client"

import React, { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { ArrowLeft, Mail } from "lucide-react"

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isSent, setIsSent] = useState(false)

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset`,
      })
      if (error) throw error
      setIsSent(true)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error desconocido"
      setError(msg)
    } finally {
      setIsLoading(false)
    }
  }

  if (isSent) {
    return (
      <div className="px-4 py-8 min-h-[calc(100vh-5rem)]">
        <Link
          href="/auth/login"
          className="inline-flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wider mb-8 hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al login
        </Link>

        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mb-6">
            <Mail className="w-6 h-6 text-primary" />
          </div>
          <h1 className="text-xl font-medium text-foreground tracking-tight mb-3">
            Revisa tu email
          </h1>
          <p className="text-sm text-muted-foreground text-center max-w-[300px] leading-relaxed">
            Si existe una cuenta con <span className="text-foreground">{email}</span>, recibiras un enlace para restablecer tu contrasena.
          </p>
          <Link
            href="/auth/login"
            className="mt-8 text-xs text-primary uppercase tracking-wider font-semibold hover:underline"
          >
            Volver al login
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 py-8 min-h-[calc(100vh-5rem)]">
      <Link
        href="/auth/login"
        className="inline-flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wider mb-8 hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver al login
      </Link>

      <header className="mb-10">
        <p className="text-[10px] text-muted-foreground uppercase tracking-[0.3em] mb-2">
          ComunidadSTR
        </p>
        <h1 className="text-xl font-medium text-foreground tracking-tight">
          Restablecer contrasena
        </h1>
        <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
          Ingresa tu email y te enviaremos un enlace para crear una nueva contrasena.
        </p>
      </header>

      <form onSubmit={handleReset} className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Label htmlFor="email" className="text-xs uppercase tracking-wider text-muted-foreground">
            Email
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="tu@email.com"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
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
          {isLoading ? "Enviando..." : "Enviar enlace"}
        </Button>
      </form>
    </div>
  )
}
