"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useTheme } from "next-themes"
import { Sidebar } from "@/components/sidebar"
import TopNav from "@/components/top-nav"

interface DashboardLayoutClientProps {
  children: React.ReactNode
  userRole: string
}

export default function DashboardLayoutClient({ children, userRole }: DashboardLayoutClientProps) {
  const { theme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return null
  }

  return (
    <div className={`flex h-screen ${theme === "dark" ? "dark" : ""}`}>
      <Sidebar userRole={userRole} />
      <div className="w-full flex flex-1 flex-col">
        <header className="h-16 border-b border-gray-200 dark:border-[#1F1F23]">
          <TopNav userRole={userRole} />
        </header>
        <main className="flex-1 overflow-auto bg-white dark:bg-[#0F0F12] p-4 sm:pl-8">{children}</main>
      </div>
    </div>
  )
}
