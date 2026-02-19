import { redirect } from "next/navigation"
import { getCurrentUser, isAdmin } from "@/lib/auth"
import DashboardLayout from "../dashboard/layout"

export default async function FinanceiroLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const currentUser = await getCurrentUser()
  const userIsAdmin = await isAdmin()

  if (!currentUser || !userIsAdmin) {
    redirect("/dashboard")
  }

  return <DashboardLayout>{children}</DashboardLayout>
}
