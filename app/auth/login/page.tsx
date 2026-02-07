"use client"

import React, { Suspense } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { ArrowLeft, Mail } from "lucide-react"

function LoginForm() {
  const searchParams = useSearchParams()
  const next = searchParams.get("next") || "/"
  const [email, setEmail] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isSent, setIsSent] = useState(false)

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    try {
      const redirectBase = process.env.NEXT_PUBLIC_SUPABASE_REDIRECT_URL
      let emailRedirectTo: string | undefined

      if (redirectBase) {
        const callbackUrl = new URL(redirectBase)
        callbackUrl.searchParams.set("next", next)
        emailRedirectTo = callbackUrl.toString()
      }

      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          ...(emailRedirectTo && { emailRedirectTo }),
        },
      })
      if (error) throw error
      setIsSent(true)
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  if (isSent) {
    return (
      <div className="px-4 py-8 min-h-[calc(100vh-5rem)]">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wider mb-8 hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver
        </Link>

        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center mb-6">
            <Mail className="w-6 h-6 text-accent" />
          </div>
          <h1 className="text-xl font-medium text-foreground tracking-tight mb-3">
            Revisa tu email
          </h1>
          <p className="text-sm text-muted-foreground text-center max-w-[280px] leading-relaxed">
            Enviamos un enlace a <span className="text-foreground">{email}</span>. Haz clic para iniciar sesion.
          </p>
          <Button
            variant="outline"
            className="mt-8 text-xs uppercase tracking-wider bg-transparent"
            onClick={() => setIsSent(false)}
          >
            Probar otro email
          </Button>
        </div>
      </div>
    )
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
          Iniciar sesion
        </h1>
      </header>

      <form onSubmit={handleMagicLink} className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <Label htmlFor="email" className="text-xs uppercase tracking-wider text-muted-foreground">
            Email
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="tu@email.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-12 bg-card border-border text-foreground placeholder:text-muted-foreground"
          />
        </div>

        <p className="text-xs text-muted-foreground leading-relaxed">
          Te enviaremos un enlace para iniciar sesion. Sin contrasena.
        </p>

        {error && (
          <p className="text-xs text-destructive uppercase tracking-wider">{error}</p>
        )}

        <Button
          type="submit"
          className="w-full h-12 text-xs uppercase tracking-[0.2em] font-medium mt-2"
          disabled={isLoading}
        >
          {isLoading ? "Enviando..." : "Enviar enlace"}
        </Button>
      </form>

      <div className="mt-8 p-3 border border-border bg-card/50">
        <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
          MVP: validacion simulada
        </p>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  )
}
