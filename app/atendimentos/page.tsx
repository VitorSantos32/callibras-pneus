import { getCurrentUser, canEditServices, canDelete } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { ServicesList } from "@/components/services-list"
import { Wrench } from "lucide-react"

export default async function AtendimentosPage() {
  const currentUser = await getCurrentUser()
  const userCanEdit = await canEditServices()
  const userCanDelete = await canDelete()

  const supabase = await createClient()
  const { data: services } = await supabase.from("services").select("*").order("created_at", { ascending: false })

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-3">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Atendimentos</h1>
        <p className="text-base text-gray-600 dark:text-gray-400 leading-relaxed">
          Gerencie os atendimentos e serviços da oficina com eficiência
        </p>
      </div>

      {/* Content Section */}
      <div className="bg-white dark:bg-[#0F0F12] border border-gray-200 dark:border-[#1F1F23] rounded-xl shadow-sm">
        <div className="p-8">
          <ServicesList services={services || []} canEdit={userCanEdit} canDelete={userCanDelete} />
        </div>
      </div>
    </div>
  )
}
