"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { TrendingUp } from "lucide-react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

export function MonthlyRevenueReport() {
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear())
  const [monthlyData, setMonthlyData] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const fetchMonthlyRevenue = async () => {
      setIsLoading(true)
      const supabase = createClient()

      const startDate = new Date(selectedYear, 0, 1)
      const endDate = new Date(selectedYear + 1, 0, 1)

      const { data: sales } = await supabase
        .from("sales")
        .select("total_price, created_at")
        .gte("created_at", startDate.toISOString())
        .lt("created_at", endDate.toISOString())

      const { data: services } = await supabase
        .from("services")
        .select("value, created_at")
        .gte("created_at", startDate.toISOString())
        .lt("created_at", endDate.toISOString())

      // Agrupar por mês
      const monthlyRevenue: any[] = []

      for (let month = 0; month < 12; month++) {
        const monthStart = new Date(selectedYear, month, 1)
        const monthEnd = new Date(selectedYear, month + 1, 1)

        const monthSales = sales?.filter((sale) => {
          const saleDate = new Date(sale.created_at)
          return saleDate >= monthStart && saleDate < monthEnd
        }) || []

        const monthServices = services?.filter((service) => {
          const serviceDate = new Date(service.created_at)
          return serviceDate >= monthStart && serviceDate < monthEnd
        }) || []

        const totalSales = monthSales.reduce((acc, sale) => acc + Number(sale.total_price), 0)
        const totalServices = monthServices.reduce((acc, service) => acc + Number(service.value), 0)

        monthlyRevenue.push({
          month: monthStart.toLocaleDateString("pt-BR", { month: "short", year: "2-digit" }),
          sales: totalSales,
          services: totalServices,
          total: totalSales + totalServices,
        })
      }

      setMonthlyData(monthlyRevenue)
      setIsLoading(false)
    }

    fetchMonthlyRevenue()
  }, [selectedYear])

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value)
  }



  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-3 shadow-lg">
          <p className="text-white font-semibold">{label}</p>
          <p className="text-green-400 text-sm">
            Vendas: {formatCurrency(payload.find((p: any) => p.dataKey === "sales")?.value || 0)}
          </p>
          <p className="text-blue-400 text-sm">
            Serviços: {formatCurrency(payload.find((p: any) => p.dataKey === "services")?.value || 0)}
          </p>
          <p className="text-white text-sm font-semibold">
            Total: {formatCurrency(payload.find((p: any) => p.dataKey === "total")?.value || 0)}
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <Card className="border-0 shadow-lg bg-slate-800/40 backdrop-blur-md border border-slate-700/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-white text-lg sm:text-xl">
          <TrendingUp className="h-5 w-5 text-primary" />
          Receita Mensal
        </CardTitle>
        <CardDescription className="text-gray-400">Análise de faturamento por mês</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-300 mb-2">Selecione o Ano</label>
            <Input
              type="number"
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number.parseInt(e.target.value) || new Date().getFullYear())}
              placeholder="Digite o ano"
              className="bg-slate-700/50 border-slate-600 text-white placeholder-gray-500"
              min="2000"
              max="2100"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="text-gray-400">Carregando dados...</div>
        ) : (
          <>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis
                    dataKey="month"
                    stroke="#9CA3AF"
                    fontSize={12}
                    tick={{ fill: "#9CA3AF" }}
                  />
                  <YAxis
                    stroke="#9CA3AF"
                    fontSize={12}
                    tick={{ fill: "#9CA3AF" }}
                    tickFormatter={(value) => `R$ ${(value / 1000).toFixed(0)}k`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="sales" stackId="a" fill="#10B981" />
                  <Bar dataKey="services" stackId="a" fill="#3B82F6" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              {monthlyData.map((month, index) => (
                <div key={index} className="p-3 bg-slate-700/30 rounded-lg">
                  <p className="text-xs text-gray-400 uppercase">{month.month}</p>
                  <p className="text-sm font-bold text-white">{formatCurrency(month.total)}</p>
                  <div className="flex justify-center gap-2 text-xs mt-1">
                    <span className="text-green-400">{formatCurrency(month.sales)}</span>
                    <span className="text-blue-400">{formatCurrency(month.services)}</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
