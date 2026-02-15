"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { AlignJustify, PenSquare, Sparkles, User } from "lucide-react"
import { cn } from "@/lib/utils"

const navItems = [
  { href: "/", label: "Eventos", icon: AlignJustify },
  { href: "/create", label: "Crear", icon: PenSquare },
  { href: "/featured", label: "Destacados", icon: Sparkles },
  { href: "/profile", label: "Perfil", icon: User },
]

export function BottomNav() {
  const pathname = usePathname()

  // Hide on login pages
  if (pathname?.startsWith("/auth")) return null

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-md border-t border-border z-50">
      <div className="max-w-md mx-auto flex items-center justify-around h-16">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1.5 px-4 py-2 transition-colors",
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <item.icon className="w-5 h-5" strokeWidth={1.5} />
              <span className="text-[10px] tracking-wide font-medium">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
