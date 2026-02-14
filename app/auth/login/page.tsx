"use client"

import React, { Suspense } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useState } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"

function LoginForm() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const next = searchParams.get("next") || "/"
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) throw error
      router.push(next)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error desconocido"
      if (msg.toLowerCase().includes("invalid login credentials")) {
        setError("Email o contrasena incorrectos.")
      } else if (msg.toLowerCase().includes("email not confirmed")) {
        setError("Tu email aun no fue confirmado. Revisa tu bandeja de entrada.")
      } else {
        setError(msg)
      }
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
          Iniciar sesion
        </h1>
      </header>

      <form onSubmit={handleLogin} className="flex flex-col gap-5">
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

        <div className="flex flex-col gap-2">
          <Label htmlFor="password" className="text-xs uppercase tracking-wider text-muted-foreground">
            Contrasena
          </Label>
          <Input
            id="password"
            type="password"
            placeholder="Tu contrasena"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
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
          {isLoading ? "Entrando..." : "Entrar"}
        </Button>

        <div className="flex flex-col gap-3 pt-2">
          <Link
            href="/auth/signup"
            className="text-xs text-primary uppercase tracking-wider font-semibold text-center hover:underline"
          >
            Crear cuenta
          </Link>
          <Link
            href="/auth/forgot"
            className="text-xs text-muted-foreground uppercase tracking-wider text-center hover:text-foreground transition-colors"
          >
            Olvidaste tu contrasena?
          </Link>
        </div>
      </form>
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
