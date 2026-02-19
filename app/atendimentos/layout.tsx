import type React from "react"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/auth"
import DashboardLayoutClient from "../dashboard/layout-client"

export default async function AtendimentosLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const currentUser = await getCurrentUser()

  if (!currentUser) {
    redirect("/auth/login")
  }

  return (
    <DashboardLayoutClient userRole={currentUser.role}>
      {children}
    </DashboardLayoutClient>
  )
}
