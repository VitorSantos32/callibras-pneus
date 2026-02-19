import { isAdmin, canEdit, canDelete } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { ClientsList } from "@/components/clients-list"
import { Users } from "lucide-react"

export default async function ClientesPage() {
  const userIsAdmin = await isAdmin()

  if (!userIsAdmin) {
    return null // The layout will handle redirect
  }

  const userCanEdit = await canEdit()
  const userCanDelete = await canDelete()

  const supabase = await createClient()
  const { data: clients } = await supabase.from("clients").select("*").order("created_at", { ascending: false })

  return (
    <div className="space-y-6 p-6">
      {/* Header Section */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-teal-500/20 rounded-lg">
            <Users className="h-6 w-6 text-teal-600 dark:text-teal-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Clientes</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Gerencie os clientes cadastrados
            </p>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="bg-white dark:bg-[#1F1F23] border border-gray-200 dark:border-[#2B2B30] rounded-xl shadow-sm">
        <div className="p-6">
          <ClientsList clients={clients || []} canEdit={userCanEdit} canDelete={userCanDelete} />
        </div>
      </div>
    </div>
  )
}
