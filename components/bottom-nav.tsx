"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { AlignJustify, PenSquare, Sparkles, User } from "lucide-react"

const navItems = [
  { href: "/", label: "Eventos", icon: AlignJustify },
  { href: "/create", label: "Crear", icon: PenSquare },
  { href: "/featured", label: "Destacados", icon: Sparkles },
  { href: "/profile", label: "Perfil", icon: User },
]

export function BottomNav() {
  const pathname = usePathname()

  if (pathname?.startsWith("/auth")) return null

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 pb-[env(safe-area-inset-bottom)]">
      <div className="max-w-md mx-auto px-4 pb-2">
        <div className="flex items-center justify-around h-16 bg-[#1A1F26] rounded-2xl border border-border/50">
          {navItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  isActive
                    ? "flex flex-col items-center justify-center gap-1 px-5 py-2 rounded-xl bg-[#2A3040] text-primary"
                    : "flex flex-col items-center justify-center gap-1 px-5 py-2 rounded-xl text-muted-foreground"
                }
              >
                <item.icon className="w-5 h-5" strokeWidth={1.5} />
                <span className="text-[10px] tracking-wide font-medium">{item.label}</span>
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
