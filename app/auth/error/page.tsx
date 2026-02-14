import Link from "next/link"
import { ArrowLeft, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const params = await searchParams

  return (
    <div className="px-4 py-8 min-h-[calc(100vh-5rem)]">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wider mb-8 hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver
      </Link>

      <div className="flex flex-col items-center justify-center py-12">
        <div className="w-20 h-20 rounded-full flex items-center justify-center bg-destructive/10 border border-destructive mb-8">
          <AlertCircle className="w-8 h-8 text-destructive" strokeWidth={1.5} />
        </div>

        <h1 className="text-xl font-medium text-foreground tracking-tight mb-4 text-center">
          Algo salio mal
        </h1>

        <p className="text-sm text-muted-foreground text-center max-w-xs leading-relaxed mb-8">
          {params?.error ? `Error: ${params.error}` : "Ocurrio un error inesperado."}
        </p>

        <Button asChild className="text-xs uppercase tracking-[0.2em]">
          <Link href="/auth/login">Volver a intentar</Link>
        </Button>
      </div>
    </div>
  )
}
