import { redirect } from "next/navigation"
import { getCurrentUser, isAdmin } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { Truck, Building, Phone, Mail, Star } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FornecedoresClient } from "@/components/fornecedores-client"

export default async function FornecedoresPage() {
  const currentUser = await getCurrentUser()
  const userIsAdmin = await isAdmin()

  if (!currentUser || !userIsAdmin) {
    redirect("/dashboard")
  }

  const supabase = await createClient()

  // Buscar fornecedores do banco de dados
  const { data: suppliers, error } = await supabase
    .from("suppliers")
    .select("*")
    .order("created_at", { ascending: false })

  if (error) {
    console.warn("Erro ao buscar fornecedores:", error.message)
    // Retorna array vazio se houver erro
  }

  const finalSuppliers = suppliers || []

  const formatCNPJ = (cnpj: string) => {
    return cnpj.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5')
  }

  const getRatingStars = (rating: number) => {
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 !== 0
    const emptyStars = 5 - Math.ceil(rating)

    return (
      <div className="flex items-center gap-1">
        {[...Array(fullStars)].map((_, i) => (
          <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
        ))}
        {hasHalfStar && <Star className="h-3 w-3 fill-yellow-400/50 text-yellow-400" />}
        {[...Array(emptyStars)].map((_, i) => (
          <Star key={i} className="h-3 w-3 text-gray-300" />
        ))}
        <span className="text-xs text-gray-500 ml-1">{rating.toFixed(1)}</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Fornecedores</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Gerencie seus fornecedores e condições de compra
          </p>
        </div>
        <FornecedoresClient suppliers={finalSuppliers} />
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <Card className="bg-white dark:bg-[#0F0F12] border border-gray-200 dark:border-[#1F1F23]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Total de Fornecedores</CardTitle>
            <Truck className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">{suppliers.length}</div>
            <p className="text-xs text-gray-500 dark:text-gray-400">cadastrados</p>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-[#0F0F12] border border-gray-200 dark:border-[#1F1F23]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Ativos</CardTitle>
            <Building className="h-4 w-4 text-green-600 dark:text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {suppliers.filter(s => s.active).length}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">fornecedores</p>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-[#0F0F12] border border-gray-200 dark:border-[#1F1F23]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Avaliação Média</CardTitle>
            <Star className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {suppliers.length > 0 ? (suppliers.reduce((acc, s) => acc + s.rating, 0) / suppliers.length).toFixed(1) : '0.0'}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">estrelas</p>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-[#0F0F12] border border-gray-200 dark:border-[#1F1F23]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Prazo Médio</CardTitle>
            <Phone className="h-4 w-4 text-purple-600 dark:text-purple-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {suppliers.length > 0 ? Math.round(suppliers.reduce((acc, s) => acc + s.delivery_time, 0) / suppliers.length) : 0}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">dias entrega</p>
          </CardContent>
        </Card>
      </div>

      {/* Suppliers List */}
      <div className="grid gap-4 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
        {finalSuppliers.map((supplier) => (
          <Card key={supplier.id} className="bg-white dark:bg-[#0F0F12] border border-gray-200 dark:border-[#1F1F23]">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg text-gray-900 dark:text-white">{supplier.name}</CardTitle>
                  <CardDescription className="text-sm text-gray-600 dark:text-gray-400">
                    CNPJ: {formatCNPJ(supplier.cnpj)}
                  </CardDescription>
                </div>
                <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                  supplier.active
                    ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400'
                    : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400'
                }`}>
                  {supplier.active ? 'Ativo' : 'Inativo'}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600 dark:text-gray-400">Contato</p>
                  <p className="font-medium text-gray-900 dark:text-white">{supplier.contact}</p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400">Produtos</p>
                  <p className="font-medium text-gray-900 dark:text-white">{supplier.products_count}</p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-3 w-3 text-gray-400" />
                  <span className="text-gray-600 dark:text-gray-400 truncate">{supplier.email}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-3 w-3 text-gray-400" />
                  <span className="text-gray-600 dark:text-gray-400">{supplier.phone}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600 dark:text-gray-400">Prazo Pgto</p>
                  <p className="font-medium text-gray-900 dark:text-white">{supplier.payment_terms}</p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400">Entrega</p>
                  <p className="font-medium text-gray-900 dark:text-white">{supplier.delivery_time} dias</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-[#2B2B30]">
                {getRatingStars(supplier.rating)}
                <div className="flex gap-2">
                  <FornecedoresClient suppliers={[supplier]} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

    </div>
  )
}
