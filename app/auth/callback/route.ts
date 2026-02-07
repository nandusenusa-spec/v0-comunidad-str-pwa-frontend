import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get("code")
  const token_hash = requestUrl.searchParams.get("token_hash")
  const type = requestUrl.searchParams.get("type")
  const next = requestUrl.searchParams.get("next") ?? "/"
  const origin = requestUrl.origin

  console.log("[v0] Auth callback hit:", { code: !!code, token_hash: !!token_hash, type, next })

  const supabase = await createClient()

  // Handle PKCE flow (code exchange)
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    console.log("[v0] Code exchange result:", { error: error?.message })
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  // Handle magic link token_hash flow
  if (token_hash && type) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash,
      type: type as "magiclink" | "email",
    })
    console.log("[v0] Token hash verify result:", { error: error?.message })
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  console.log("[v0] Auth callback failed, redirecting to error page")
  return NextResponse.redirect(`${origin}/auth/error`)
}
