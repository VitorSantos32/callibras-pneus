import { isAdmin } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DollarSign, TrendingUp, Package, Wrench, Calendar, BarChart3 } from "lucide-react"
import { MonthlyRevenueReport } from "@/components/monthly-revenue-report"
import { DailyRevenueReport } from "@/components/daily-revenue-report"

export default async function RelatoriosPage() {
  const userIsAdmin = await isAdmin()

  if (!userIsAdmin) {
    return null // The layout will handle redirect
  }

  const supabase = await createClient()
  const { data: sales } = await supabase.from("sales").select("total_price, created_at")
  const { data: services } = await supabase.from("services").select("value, created_at")
  const { data: products } = await supabase.from("products").select("price, stock")

  // Calcular métricas
  const totalSales = sales?.reduce((acc, sale) => acc + Number(sale.total_price), 0) || 0
  const totalServices = services?.reduce((acc, service) => acc + Number(service.value), 0) || 0
  const totalRevenue = totalSales + totalServices

  const totalProductsValue =
    products?.reduce((acc, product) => acc + Number(product.price) * Number(product.stock), 0) || 0

  // Receitas do mês atual (vendas + serviços)
  const currentMonth = new Date().getMonth()
  const currentYear = new Date().getFullYear()

  const monthlySales =
    sales?.filter((sale) => {
      const saleDate = new Date(sale.created_at)
      return saleDate.getMonth() === currentMonth && saleDate.getFullYear() === currentYear
    }) || []

  const monthlyServices =
    services?.filter((service) => {
      const serviceDate = new Date(service.created_at)
      return serviceDate.getMonth() === currentMonth && serviceDate.getFullYear() === currentYear
    }) || []

  const monthlySalesRevenue = monthlySales.reduce((acc, sale) => acc + Number(sale.total_price), 0)
  const monthlyServicesRevenue = monthlyServices.reduce((acc, service) => acc + Number(service.value), 0)
  const monthlyRevenue = monthlySalesRevenue + monthlyServicesRevenue

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value)
  }

  const stats = [
    {
      title: "Faturamento Total",
      value: formatCurrency(totalRevenue),
      description: "Vendas + Serviços",
      icon: DollarSign,
      color: "text-green-600 dark:text-green-400",
      bgColor: "bg-green-500/20",
    },
    {
      title: "Faturamento do Mês",
      value: formatCurrency(monthlyRevenue),
      description: `${monthlySales.length} vendas este mês`,
      icon: TrendingUp,
      color: "text-blue-600 dark:text-blue-400",
      bgColor: "bg-blue-500/20",
    },
    {
      title: "Estoque Total",
      value: formatCurrency(totalProductsValue),
      description: `${products?.length || 0} produtos`,
      icon: Package,
      color: "text-purple-600 dark:text-purple-400",
      bgColor: "bg-purple-500/20",
    },
    {
      title: "Serviços Realizados",
      value: services?.length || 0,
      description: formatCurrency(totalServices),
      icon: Wrench,
      color: "text-red-600 dark:text-red-400",
      bgColor: "bg-red-500/20",
    },
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-3">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Relatórios</h1>
        <p className="text-base text-gray-600 dark:text-gray-400 leading-relaxed">
          Acompanhe o desempenho da sua oficina
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <Card key={index} className="bg-white dark:bg-[#1F1F23] border border-gray-200 dark:border-[#2B2B30] shadow-sm hover:shadow-md transition-all duration-300">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">{stat.title}</CardTitle>
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`h-5 w-5 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{stat.description}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Charts Section */}
      <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
        <Card className="bg-white dark:bg-[#1F1F23] border border-gray-200 dark:border-[#2B2B30] shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white">Receita Mensal</CardTitle>
          </CardHeader>
          <CardContent>
            <MonthlyRevenueReport />
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-[#1F1F23] border border-gray-200 dark:border-[#2B2B30] shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white">Receita Diária</CardTitle>
          </CardHeader>
          <CardContent>
            <DailyRevenueReport />
          </CardContent>
        </Card>
      </div>

      {/* Additional Reports */}
      <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
        <Card className="bg-white dark:bg-[#1F1F23] border border-gray-200 dark:border-[#2B2B30] shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
              <Calendar className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              Período do Relatório
            </CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-400">Dados consolidados do sistema</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#2B2B30] rounded-lg">
              <span className="text-sm text-gray-600 dark:text-gray-400">Total de Vendas</span>
              <span className="text-sm font-semibold text-gray-900 dark:text-white">{sales?.length || 0}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#2B2B30] rounded-lg">
              <span className="text-sm text-gray-600 dark:text-gray-400">Total de Atendimentos</span>
              <span className="text-sm font-semibold text-gray-900 dark:text-white">{services?.length || 0}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#2B2B30] rounded-lg">
              <span className="text-sm text-gray-600 dark:text-gray-400">Produtos em Estoque</span>
              <span className="text-sm font-semibold text-gray-900 dark:text-white">{products?.length || 0}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-[#1F1F23] border border-gray-200 dark:border-[#2B2B30] shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
              <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
              Desempenho
            </CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-400">Análise de faturamento</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Vendas</span>
                <span className="font-semibold text-gray-900 dark:text-white">{formatCurrency(totalSales)}</span>
              </div>
              <div className="h-2 bg-gray-200 dark:bg-[#2B2B30] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-yellow-400 to-red-500"
                  style={{
                    width: `${totalRevenue > 0 ? (totalSales / totalRevenue) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Serviços</span>
                <span className="font-semibold text-gray-900 dark:text-white">{formatCurrency(totalServices)}</span>
              </div>
              <div className="h-2 bg-gray-200 dark:bg-[#2B2B30] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-400 to-purple-500"
                  style={{
                    width: `${totalRevenue > 0 ? (totalServices / totalRevenue) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
