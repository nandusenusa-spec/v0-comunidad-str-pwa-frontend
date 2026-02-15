import { createClient } from "@supabase/supabase-js"
import { createClient as createServerClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

// DEV ONLY: Admin bypass login — generates a session without email OTP
export async function POST(request: Request) {
  const { email } = await request.json()

  const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )

  // Generate a magic link (won't send email, just gives us the token)
  const { data: linkData, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
    type: "magiclink",
    email,
  })

  if (linkError || !linkData) {
    return NextResponse.json({ error: linkError?.message || "No se pudo generar el link" }, { status: 500 })
  }

  // Extract the OTP from the generated link
  const otp = linkData.properties?.email_otp

  if (!otp) {
    return NextResponse.json({ error: "No se pudo obtener el OTP" }, { status: 500 })
  }

  // Now verify using the regular client to create a proper session
  const supabase = await createServerClient()
  const { error: verifyError } = await supabase.auth.verifyOtp({
    email,
    token: otp,
    type: "magiclink",
  })

  if (verifyError) {
    return NextResponse.json({ error: verifyError.message }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
