import { redirect } from "next/navigation"
import { getCurrentUser, isAdmin } from "@/lib/auth"
import DashboardLayout from "../dashboard/layout"

export default async function FornecedoresLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const currentUser = await getCurrentUser()
  const userIsAdmin = await isAdmin()

  if (!currentUser) {
    redirect("/auth/login")
  }

  if (!userIsAdmin) {
    redirect("/dashboard")
  }

  return <DashboardLayout>{children}</DashboardLayout>
}
