"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Package, ShoppingCart, Wrench, BarChart3, LogOut, Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { cn } from "@/lib/utils"

interface MobileNavProps {
  userRole: string
}

export function MobileNav({ userRole }: MobileNavProps) {
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push("/auth/login")
    router.refresh()
  }

  const navigation = [
    {
      name: "Dashboard",
      href: "/dashboard",
      icon: Home,
      allowedRoles: ["admin", "funcionario"],
    },
    {
      name: "Produtos",
      href: "/produtos",
      icon: Package,
      allowedRoles: ["admin", "funcionario"],
    },
    {
      name: "Vendas",
      href: "/vendas",
      icon: ShoppingCart,
      allowedRoles: ["admin", "funcionario"],
    },
    {
      name: "Atendimentos",
      href: "/atendimentos",
      icon: Wrench,
      allowedRoles: ["admin", "funcionario"],
    },
    {
      name: "Relatórios",
      href: "/relatorios",
      icon: BarChart3,
      allowedRoles: ["admin"],
    },
  ]

  const visibleNavigation = navigation.filter((item) => item.allowedRoles.includes(userRole))

  return (
    <>
      {/* Menu Button */}
      <div className="flex items-center justify-between md:hidden fixed top-0 left-0 right-0 z-40 bg-gradient-to-b from-red-900/50 via-red-800/45 to-yellow-700/40 backdrop-blur-sm border-b border-white/10 p-4">
        <Button variant="ghost" size="icon" onClick={() => setIsOpen(!isOpen)} className="text-white">
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </Button>
        <div className="relative w-12 h-8">
          <Image
            src="/images/logotipo-20callibras-20pneus-20.png"
            alt="Callibras Pneus"
            fill
            className="object-contain drop-shadow-lg"
          />
        </div>
        <div className="w-10"></div>
      </div>

      {isOpen && <div className="fixed inset-0 bg-black/50 z-30 md:hidden" onClick={() => setIsOpen(false)} />}

      <div
        className={cn(
          "fixed left-0 top-0 h-screen w-64 bg-gradient-to-b from-red-900/50 via-red-800/45 to-yellow-700/40 text-sidebar-foreground border-r border-sidebar-border backdrop-blur-sm transition-transform duration-300 z-40 flex flex-col overflow-hidden md:hidden",
          isOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex flex-col items-center gap-3 p-4 border-b border-white/10">
          <div className="relative w-24 h-16">
            <Image
              src="/images/logotipo-20callibras-20pneus-20.png"
              alt="Callibras Pneus"
              fill
              className="object-contain drop-shadow-lg"
            />
          </div>
        </div>

        <nav className="flex-1 space-y-2 p-3 overflow-y-auto">
          {visibleNavigation.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-md px-4 py-3 text-sm font-semibold transition-all duration-200",
                  isActive
                    ? "bg-white/25 text-white shadow-lg backdrop-blur-sm"
                    : "text-white/85 hover:bg-white/15 hover:text-white backdrop-blur-sm",
                )}
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                <span className="truncate">{item.name}</span>
              </Link>
            )
          })}
        </nav>

        <div className="border-t border-sidebar-border/50 p-4 space-y-3">
          <div className="rounded-lg bg-sidebar-accent/10 border border-sidebar-accent/20 p-3">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-xs font-semibold text-sidebar-accent/80">Sistema Online</span>
            </div>
            <p className="text-xs text-sidebar-foreground/60 capitalize">
              Perfil: <span className="font-semibold text-sidebar-accent">{userRole}</span>
            </p>
          </div>
          <Button
            onClick={handleLogout}
            variant="ghost"
            className="w-full justify-start gap-3 text-sidebar-foreground/70 hover:bg-sidebar-accent/10 hover:text-sidebar-accent transition-all duration-200"
          >
            <LogOut className="h-5 w-5" />
            Sair
          </Button>
        </div>
      </div>
    </>
  )
}
