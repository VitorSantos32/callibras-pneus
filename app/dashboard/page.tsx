import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { Package, Wrench, ShoppingCart, Calendar, Activity } from "lucide-react"
import DashboardLayout from "./layout"

export default async function DashboardPage() {
  const currentUser = await getCurrentUser()

  if (!currentUser) {
    redirect("/auth/login")
  }

  const supabase = await createClient()

  const { data: products } = await supabase.from("products").select("*")
  const { data: sales } = await supabase.from("sales").select("*")
  const { data: services } = await supabase.from("services").select("*")
  const { data: clients } = await supabase.from("clients").select("*")

  // Count totals
  const totalProducts = products?.length || 0
  const totalClients = clients?.length || 0
  const totalServices = services?.length || 0
  const totalSales = sales?.length || 0

  // Get recent sales (last 5)
  const recentSales = sales?.slice(0, 5).map(sale => ({
    id: sale.id,
    description: `Venda #${sale.id}`,
    date: new Date(sale.created_at).toLocaleDateString('pt-BR'),
    type: 'sale'
  })) || []

  // Get recent services (last 5)
  const recentServices = services?.slice(0, 5).map(service => ({
    id: service.id,
    description: `Atendimento - ${service.vehicle_model || 'Veículo'}`,
    date: new Date(service.created_at).toLocaleDateString('pt-BR'),
    type: 'service'
  })) || []

  const recentActivities = [...recentSales, ...recentServices]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 8)



  const dashboardContent = (
    <div className="space-y-6">
      {/* Header - Removed icon */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Bem-vindo ao Callibras Pneus - Acompanhe o desempenho da sua oficina
        </p>
      </div>

      {/* Main Stats Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-[#0F0F12] rounded-xl p-6 flex flex-col border border-gray-200 dark:border-[#1F1F23]">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4 text-left flex items-center gap-2">
            <Package className="w-3.5 h-3.5 text-zinc-900 dark:text-zinc-50" />
            Controle de Estoque
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#1F1F23] rounded-lg">
              <span className="text-sm text-gray-600 dark:text-gray-400">Total de Produtos</span>
              <span className="text-lg font-bold text-gray-900 dark:text-white">{totalProducts}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#1F1F23] rounded-lg">
              <span className="text-sm text-gray-600 dark:text-gray-400">Produtos Disponíveis</span>
              <span className="text-lg font-bold text-gray-900 dark:text-white">{products?.filter(p => p.stock > 0).length || 0}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#1F1F23] rounded-lg">
              <span className="text-sm text-gray-600 dark:text-gray-400">Itens com Estoque Baixo</span>
              <span className="text-lg font-bold text-red-600 dark:text-red-400">
                {products?.filter(p => (p.stock || 0) <= 5).length || 0}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0F0F12] rounded-xl p-6 flex flex-col border border-gray-200 dark:border-[#1F1F23]">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4 text-left flex items-center gap-2">
            <ShoppingCart className="w-3.5 h-3.5 text-zinc-900 dark:text-zinc-50" />
            Vendas e Atendimentos
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#1F1F23] rounded-lg">
              <span className="text-sm text-gray-600 dark:text-gray-400">Atendimentos Realizados</span>
              <span className="text-lg font-bold text-gray-900 dark:text-white">{totalServices}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#1F1F23] rounded-lg">
              <span className="text-sm text-gray-600 dark:text-gray-400">Vendas Concluídas</span>
              <span className="text-lg font-bold text-gray-900 dark:text-white">{totalSales}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#1F1F23] rounded-lg">
              <span className="text-sm text-gray-600 dark:text-gray-400">Produtos Vendidos</span>
              <span className="text-lg font-bold text-gray-900 dark:text-white">
                {sales?.reduce((acc, sale) => acc + (sale.quantity || 0), 0) || 0}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0F0F12] rounded-xl p-6 flex flex-col border border-gray-200 dark:border-[#1F1F23]">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4 text-left flex items-center gap-2">
            <Wrench className="w-3.5 h-3.5 text-zinc-900 dark:text-zinc-50" />
            Status da Oficina
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#1F1F23] rounded-lg">
              <span className="text-sm text-gray-600 dark:text-gray-400">Serviços Hoje</span>
              <span className="text-lg font-bold text-gray-900 dark:text-white">
                {services?.filter(s => new Date(s.created_at).toDateString() === new Date().toDateString()).length || 0}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#1F1F23] rounded-lg">
              <span className="text-sm text-gray-600 dark:text-gray-400">Vendas Hoje</span>
              <span className="text-lg font-bold text-gray-900 dark:text-white">
                {sales?.filter(s => new Date(s.created_at).toDateString() === new Date().toDateString()).length || 0}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#1F1F23] rounded-lg">
              <span className="text-sm text-gray-600 dark:text-gray-400">Produtos Baixo Estoque</span>
              <span className="text-lg font-bold text-red-600 dark:text-red-400">
                {products?.filter(p => (p.stock || 0) <= 5).length || 0}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Activities and Additional Info */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-[#0F0F12] rounded-xl p-6 flex flex-col border border-gray-200 dark:border-[#1F1F23]">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4 text-left flex items-center gap-2">
            <Activity className="w-3.5 h-3.5 text-zinc-900 dark:text-zinc-50" />
            Atividades Recentes
          </h2>
          <div className="space-y-3">
            {recentActivities.length > 0 ? (
              recentActivities.map((activity, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#1F1F23] rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${
                      activity.type === 'sale'
                        ? 'bg-green-100 dark:bg-green-900/30'
                        : 'bg-blue-100 dark:bg-blue-900/30'
                    }`}>
                      {activity.type === 'sale' ? (
                        <ShoppingCart className={`w-4 h-4 ${
                          activity.type === 'sale'
                            ? 'text-green-600 dark:text-green-400'
                            : 'text-blue-600 dark:text-blue-400'
                        }`} />
                      ) : (
                        <Wrench className={`w-4 h-4 ${
                          activity.type === 'sale'
                            ? 'text-green-600 dark:text-green-400'
                            : 'text-blue-600 dark:text-blue-400'
                        }`} />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{activity.description}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{activity.date}</p>
                    </div>
                  </div>

                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <Activity className="w-12 h-12 text-gray-400 dark:text-gray-600 mx-auto mb-3" />
                <p className="text-sm text-gray-500 dark:text-gray-400">Nenhuma atividade recente</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-[#0F0F12] rounded-xl p-6 flex flex-col border border-gray-200 dark:border-[#1F1F23]">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4 text-left flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-zinc-900 dark:text-zinc-50" />
            Informações Úteis
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#1F1F23] rounded-lg border border-gray-200 dark:border-[#2B2B30]">
              <div>
                <h3 className="text-sm font-medium text-gray-900 dark:text-white">Próximos Atendimentos</h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Verifique atendimentos agendados na seção Atendimentos
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#1F1F23] rounded-lg border border-gray-200 dark:border-[#2B2B30]">
              <div>
                <h3 className="text-sm font-medium text-gray-900 dark:text-white">Itens com Estoque Baixo</h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {products?.filter(p => (p.stock || 0) <= 5).length || 0} produtos precisam reposição
                </p>
              </div>
            </div>



            {currentUser?.role === "admin" && (
              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#1F1F23] rounded-lg border border-gray-200 dark:border-[#2B2B30]">
                <div>
                  <h3 className="text-sm font-medium text-gray-900 dark:text-white">Relatórios Disponíveis</h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Métricas detalhadas e gráficos de desempenho
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )

  return dashboardContent
}
