"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

const navItems = [
  { href: "/", label: "Panel", icon: "⌂" },
  { href: "/search", label: "Buscar", icon: "⌕" },
  { href: "/profile", label: "Perfil", icon: "⊕" },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-[rgba(30,30,80,0.95)] backdrop-blur-sm border-t border-[rgba(255,255,255,0.08)] z-50">
      <div className="max-w-md mx-auto flex items-center justify-around h-16">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 px-6 py-2 transition-colors",
                isActive ? "text-[#C6FF00]" : "text-[rgba(240,240,245,0.45)] hover:text-[rgba(240,240,245,0.7)]"
              )}
            >
              <span className="text-lg leading-none">{item.icon}</span>
              <span className="text-[10px] uppercase tracking-[0.15em] font-semibold">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
