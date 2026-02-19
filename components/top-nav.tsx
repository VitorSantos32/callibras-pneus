"use client"

import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import Image from "next/image"
import { Bell, ChevronRight, LogOut, Settings, User } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

interface BreadcrumbItem {
  label: string
  href?: string
}

interface TopNavProps {
  userRole: string
}

export default function TopNav({ userRole }: TopNavProps) {
  const router = useRouter()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push("/auth/login")
    router.refresh()
  }

  const breadcrumbs: BreadcrumbItem[] = [
    { label: "Callibras Pneus", href: "/dashboard" },
    { label: "Sistema de Gestão" },
  ]

  return (
    <nav className="px-3 sm:px-6 flex items-center justify-between bg-white dark:bg-[#0F0F12] border-b border-gray-200 dark:border-[#1F1F23] h-full">
      <div className="font-medium text-sm hidden sm:flex items-center space-x-1 truncate max-w-[300px]">
        {breadcrumbs.map((item, index) => (
          <div key={item.label} className="flex items-center">
            {index > 0 && <ChevronRight className="h-4 w-4 text-gray-500 dark:text-gray-400 mx-1" />}
            {item.href ? (
              <Link
                href={item.href}
                className="text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
              >
                {item.label}
              </Link>
            ) : (
              <span className="text-gray-900 dark:text-gray-100">{item.label}</span>
            )}
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 sm:gap-4 ml-auto sm:ml-0">
        <button
          type="button"
          className="p-1.5 sm:p-2 hover:bg-gray-100 dark:hover:bg-[#1F1F23] rounded-full transition-colors"
        >
          <Bell className="h-4 w-4 sm:h-5 sm:w-5 text-gray-600 dark:text-gray-300" />
        </button>

        <ThemeToggle />

        <DropdownMenu>
          <DropdownMenuTrigger className="focus:outline-none">
            <Image
              src="/public/placeholder-user.jpg"
              alt="User avatar"
              width={28}
              height={28}
              className="rounded-full ring-2 ring-gray-200 dark:ring-[#2B2B30] sm:w-8 sm:h-8 cursor-pointer"
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            sideOffset={8}
            className="w-[280px] sm:w-80 bg-background border-border rounded-lg shadow-lg"
          >
            <div className="p-4">
              <div className="flex items-center gap-3 mb-4">
                <Image
                  src="/public/placeholder-user.jpg"
                  alt="User avatar"
                  width={48}
                  height={48}
                  className="rounded-full ring-2 ring-gray-200 dark:ring-[#2B2B30]"
                />
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">Usuário</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">{userRole}</p>
                </div>
              </div>

              <div className="space-y-2">
                <Link
                  href="#"
                  className="flex items-center gap-2 p-2 hover:bg-gray-50 dark:hover:bg-[#1F1F23] rounded-md transition-colors"
                >
                  <User className="h-4 w-4" />
                  <span className="text-sm">Perfil</span>
                </Link>

                <Link
                  href="#"
                  className="flex items-center gap-2 p-2 hover:bg-gray-50 dark:hover:bg-[#1F1F23] rounded-md transition-colors"
                >
                  <Settings className="h-4 w-4" />
                  <span className="text-sm">Configurações</span>
                </Link>

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 p-2 hover:bg-gray-50 dark:hover:bg-[#1F1F23] rounded-md transition-colors text-left"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="text-sm">Sair</span>
                </button>
              </div>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </nav>
  )
}
