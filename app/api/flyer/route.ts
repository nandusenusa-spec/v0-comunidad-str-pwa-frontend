import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  // Auth check
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 })
  }

  const body = await request.json()
  const { title, date, location_label, mode, organizer } = body

  if (!title || !date || !mode) {
    return NextResponse.json({ error: "Faltan campos requeridos" }, { status: 400 })
  }

  const FLYER_API_URL = process.env.FLYER_API_URL
  const FLYER_API_KEY = process.env.FLYER_API_KEY

  if (!FLYER_API_URL) {
    return NextResponse.json({ error: "FLYER_API_URL no configurada" }, { status: 500 })
  }

  // Build prompt for the AI image endpoint
  const prompt = [
    `Flyer vertical 1024x1536 para evento deportivo/comunitario.`,
    `Estilo: sistema tecnico, minimalista, sin redes sociales.`,
    `Fondo: gradiente azul-violeta (#5A4BFF a #2B2FD6).`,
    `Tipografia bold, colores claros sobre fondo oscuro.`,
    `Acento lime #C6FF00 para highlights.`,
    `Contenido:`,
    `- Titulo: "${title}"`,
    `- Fecha/hora: ${date}`,
    `- Lugar: ${location_label}`,
    `- Modo: ${mode}`,
    `- Organizador: ${organizer || "ComunidadSTR"}`,
    `Sin logos de terceros. Sin likes/comentarios. Sin emojis.`,
    `Marca: "COMUNIDADSTR" pequeno arriba.`,
    `Eslogan: "ORGANIZA. ASISTE. CUMPLE." abajo.`,
  ].join("\n")

  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    }
    if (FLYER_API_KEY) {
      headers["Authorization"] = `Bearer ${FLYER_API_KEY}`
    }

    const apiResponse = await fetch(FLYER_API_URL, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: "gpt-image-1",
        prompt,
        n: 1,
        size: "1024x1536",
        quality: "medium",
      }),
    })

    if (!apiResponse.ok) {
      const errText = await apiResponse.text()
      console.error("[v0] Flyer API error:", apiResponse.status, errText)
      return NextResponse.json({ error: "Error generando flyer" }, { status: 502 })
    }

    const result = await apiResponse.json()

    // Support both url-based and b64_json responses
    const imageData = result.data?.[0]
    if (imageData?.url) {
      return NextResponse.json({ image_url: imageData.url })
    }
    if (imageData?.b64_json) {
      return NextResponse.json({ base64_png: imageData.b64_json })
    }

    // Fallback: return whatever came back
    return NextResponse.json({ image_url: result.url || result.image_url, raw: result })
  } catch (err) {
    console.error("[v0] Flyer generation failed:", err)
    return NextResponse.json({ error: "Error de conexion con servicio de flyer" }, { status: 500 })
  }
}
