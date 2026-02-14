"use client"

import React, { Suspense, useState, useRef, useEffect, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import Link from "next/link"
import { useSearchParams, useRouter } from "next/navigation"
import { ArrowLeft, Mail } from "lucide-react"

function LoginForm() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const next = searchParams.get("next") || "/"
  const [step, setStep] = useState<"email" | "code">("email")
  const [email, setEmail] = useState("")
  const [otp, setOtp] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [cooldown, setCooldown] = useState(0)
  const formRef = useRef<HTMLFormElement>(null)

  // Cooldown countdown
  useEffect(() => {
    if (cooldown <= 0) return
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [cooldown])

  // Step 1: send OTP to email
  const handleSendCode = useCallback(async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (cooldown > 0) return
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          shouldCreateUser: true,
        },
      })
      if (error) throw error
      setCooldown(60)
      setStep("code")
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error desconocido"
      if (msg.toLowerCase().includes("rate limit") || msg.toLowerCase().includes("sending")) {
        setCooldown(60)
        setError("Espera 60 segundos antes de pedir otro codigo.")
      } else {
        setError(msg)
      }
    } finally {
      setIsLoading(false)
    }
  }, [email, cooldown])

  // Step 2: verify OTP code
  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault()
    if (otp.length !== 6) return
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    try {
      const { error } = await supabase.auth.verifyOtp({
        email,
        token: otp,
        type: "email",
      })
      if (error) throw error
      router.push(next)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error desconocido"
      if (msg.toLowerCase().includes("expired") || msg.toLowerCase().includes("invalid")) {
        setError("Codigo invalido o expirado. Intenta de nuevo.")
      } else {
        setError(msg)
      }
      setOtp("")
    } finally {
      setIsLoading(false)
    }
  }

  // Auto-submit when 6 digits filled
  const handleOtpChange = (value: string) => {
    setOtp(value)
    setError(null)
    if (value.length === 6) {
      setTimeout(() => formRef.current?.requestSubmit(), 50)
    }
  }

  // STEP 2: Code entry
  if (step === "code") {
    return (
      <div className="px-4 py-8 min-h-[calc(100vh-5rem)]">
        <button
          onClick={() => { setStep("email"); setOtp(""); setError(null) }}
          className="inline-flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wider mb-8 hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Cambiar email
        </button>

        <div className="flex flex-col items-center py-8">
          <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mb-6">
            <Mail className="w-6 h-6 text-primary" />
          </div>
          <h1 className="text-xl font-medium text-foreground tracking-tight mb-2">
            Ingresa el codigo
          </h1>
          <p className="text-sm text-muted-foreground text-center max-w-[300px] leading-relaxed mb-8">
            Enviamos un codigo de 6 digitos a <span className="text-foreground font-medium">{email}</span>
          </p>

          <form ref={formRef} onSubmit={handleVerifyCode} className="flex flex-col items-center gap-6">
            <InputOTP
              maxLength={6}
              value={otp}
              onChange={handleOtpChange}
              disabled={isLoading}
            >
              <InputOTPGroup>
                <InputOTPSlot index={0} className="w-12 h-14 text-lg bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.2)] text-foreground" />
                <InputOTPSlot index={1} className="w-12 h-14 text-lg bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.2)] text-foreground" />
                <InputOTPSlot index={2} className="w-12 h-14 text-lg bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.2)] text-foreground" />
                <InputOTPSlot index={3} className="w-12 h-14 text-lg bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.2)] text-foreground" />
                <InputOTPSlot index={4} className="w-12 h-14 text-lg bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.2)] text-foreground" />
                <InputOTPSlot index={5} className="w-12 h-14 text-lg bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.2)] text-foreground" />
              </InputOTPGroup>
            </InputOTP>

            {error && (
              <p className="text-xs text-destructive text-center">{error}</p>
            )}

            <Button
              type="submit"
              className="w-full max-w-[320px] h-12 text-xs uppercase tracking-[0.2em] font-medium"
              disabled={isLoading || otp.length !== 6}
            >
              {isLoading ? "Verificando..." : "Verificar codigo"}
            </Button>

            <button
              type="button"
              onClick={() => handleSendCode()}
              disabled={isLoading || cooldown > 0}
              className="text-xs text-muted-foreground uppercase tracking-wider hover:text-foreground transition-colors disabled:opacity-50"
            >
              {cooldown > 0 ? `Reenviar en ${cooldown}s` : "Reenviar codigo"}
            </button>
          </form>
        </div>
      </div>
    )
  }

  // STEP 1: Email entry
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
          Entrar / Crear cuenta
        </h1>
        <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
          Te enviamos un codigo de 6 digitos. Sin contrasena.
        </p>
      </header>

      <form onSubmit={handleSendCode} className="flex flex-col gap-5">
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
            onChange={(e) => { setEmail(e.target.value); setError(null) }}
            className="h-12 bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.12)] text-foreground placeholder:text-muted-foreground rounded-lg"
          />
        </div>

        {error && (
          <p className="text-xs text-destructive">{error}</p>
        )}

        <Button
          type="submit"
          className="w-full h-12 text-xs uppercase tracking-[0.2em] font-medium mt-1"
          disabled={isLoading || cooldown > 0}
        >
          {isLoading ? "Enviando codigo..." : cooldown > 0 ? `Espera ${cooldown}s` : "Enviar codigo"}
        </Button>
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
