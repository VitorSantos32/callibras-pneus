import { getCurrentUser, canEditSales, canDelete } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { SalesList } from "@/components/sales-list"
import { ShoppingCart } from "lucide-react"

export default async function VendasPage() {
  const currentUser = await getCurrentUser()
  const userCanEdit = await canEditSales()
  const userCanDelete = await canDelete()

  const supabase = await createClient()
  const { data: sales } = await supabase
    .from("sales")
    .select(`
      *,
      products (name, price)
    `)
    .order("created_at", { ascending: false })

  const { data: products } = await supabase.from("products").select("*").order("name")

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-3">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Vendas</h1>
        <p className="text-base text-gray-600 dark:text-gray-400 leading-relaxed">
          Acompanhe e gerencie todas as vendas da loja em tempo real
        </p>
      </div>

      {/* Content Section */}
      <div className="bg-white dark:bg-[#0F0F12] border border-gray-200 dark:border-[#1F1F23] rounded-xl shadow-sm">
        <div className="p-8">
          <SalesList sales={sales || []} products={products || []} canEdit={userCanEdit} canDelete={userCanDelete} />
        </div>
      </div>
    </div>
  )
}
