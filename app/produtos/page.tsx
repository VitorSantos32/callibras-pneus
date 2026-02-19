import { getCurrentUser, canEditProducts, canDelete } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { ProductsList } from "@/components/products-list"
import { Package } from "lucide-react"

export default async function ProdutosPage() {
  const currentUser = await getCurrentUser()
  const userCanEdit = await canEditProducts()
  const userCanDelete = await canDelete()

  const supabase = await createClient()
  const { data: products } = await supabase.from("products").select("*").order("created_at", { ascending: false })

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-3">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Produtos</h1>
        <p className="text-base text-gray-600 dark:text-gray-400 leading-relaxed">
          Gerencie o inventário de produtos da oficina com eficiência
        </p>
      </div>

      {/* Content Section */}
      <div className="bg-white dark:bg-[#0F0F12] border border-gray-200 dark:border-[#1F1F23] rounded-xl shadow-sm">
        <div className="p-8">
          <ProductsList products={products || []} canEdit={userCanEdit} canDelete={userCanDelete} />
        </div>
      </div>
    </div>
  )
}
