"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { DollarSign } from "lucide-react"

export function DailyRevenueReport() {
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split("T")[0])
  const [dailyRevenue, setDailyRevenue] = useState({ sales: 0, services: 0, total: 0 })
  const [isLoading, setIsLoading] = useState(false)
  const [salesDetails, setSalesDetails] = useState<any[]>([])
  const [servicesDetails, setServicesDetails] = useState<any[]>([])

  useEffect(() => {
    const fetchDailyRevenue = async () => {
      setIsLoading(true)
      const supabase = createClient()

      const selectedDateObj = new Date(selectedDate)
      const nextDay = new Date(selectedDateObj)
      nextDay.setDate(nextDay.getDate() + 1)

      const { data: sales } = await supabase
        .from("sales")
        .select("total_price, client_name, product_name, quantity, created_at")
        .gte("created_at", selectedDate + "T00:00:00")
        .lt("created_at", nextDay.toISOString().split("T")[0] + "T00:00:00")

      const { data: services } = await supabase
        .from("services")
        .select("value, client_name, service_type, created_at")
        .gte("created_at", selectedDate + "T00:00:00")
        .lt("created_at", nextDay.toISOString().split("T")[0] + "T00:00:00")

      const totalSales = sales?.reduce((acc, sale) => acc + Number(sale.total_price), 0) || 0
      const totalServices = services?.reduce((acc, service) => acc + Number(service.value), 0) || 0

      setDailyRevenue({
        sales: totalSales,
        services: totalServices,
        total: totalSales + totalServices,
      })
      setSalesDetails(sales || [])
      setServicesDetails(services || [])
      setIsLoading(false)
    }

    fetchDailyRevenue()
  }, [selectedDate])

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value)
  }

  const formattedDate = new Date(selectedDate).toLocaleDateString("pt-BR", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  })

  return (
    <Card className="border-0 shadow-lg bg-slate-800/40 backdrop-blur-md border border-slate-700/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-white text-lg sm:text-xl">
          <DollarSign className="h-5 w-5 text-primary" />
          Renda do Dia
        </CardTitle>
        <CardDescription className="text-gray-400">Selecione uma data para ver o faturamento</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-300 mb-2">Selecione a Data</label>
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-slate-700/50 border-slate-600 text-white placeholder-gray-500"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="text-gray-400">Carregando dados...</div>
        ) : (
          <>
            <div className="p-4 bg-slate-700/30 rounded-lg">
              <div className="text-sm text-gray-400 mb-3">
                Faturamento em <span className="font-semibold text-white capitalize">{formattedDate}</span>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-gray-400 mb-1">Vendas</p>
                  <p className="text-lg font-bold text-green-400">{formatCurrency(dailyRevenue.sales)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-1">Serviços</p>
                  <p className="text-lg font-bold text-blue-400">{formatCurrency(dailyRevenue.services)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-1">Total</p>
                  <p className="text-lg font-bold text-white">{formatCurrency(dailyRevenue.total)}</p>
                </div>
              </div>
            </div>

            {salesDetails.length > 0 || servicesDetails.length > 0 ? (
              <div className="space-y-4">
                {salesDetails.length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold text-white mb-2">Vendas ({salesDetails.length})</h4>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {salesDetails.map((sale, index) => (
                        <div key={index} className="flex justify-between text-xs p-2 bg-slate-700/20 rounded">
                          <div>
                            <p className="text-gray-300">{sale.client_name}</p>
                            <p className="text-gray-500">
                              {sale.product_name} (x{sale.quantity})
                            </p>
                          </div>
                          <p className="font-semibold text-green-400">{formatCurrency(sale.total_price)}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {servicesDetails.length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold text-white mb-2">Serviços ({servicesDetails.length})</h4>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {servicesDetails.map((service, index) => (
                        <div key={index} className="flex justify-between text-xs p-2 bg-slate-700/20 rounded">
                          <div>
                            <p className="text-gray-300">{service.client_name}</p>
                            <p className="text-gray-500">{service.service_type}</p>
                          </div>
                          <p className="font-semibold text-blue-400">{formatCurrency(service.value)}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-4 text-center text-gray-400">Nenhum registro para o dia selecionado</div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}
