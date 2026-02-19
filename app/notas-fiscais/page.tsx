"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText, Wrench, ShoppingCart } from "lucide-react"
import { NFServiceEmission } from "@/components/nf-service-emission"
import { NFSaleEmission } from "@/components/nf-sale-emission"

export default function NotasFiscaisPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-3">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Notas Fiscais</h1>
        <p className="text-base text-gray-600 dark:text-gray-400 leading-relaxed">
          Emita notas fiscais para atendimentos e vendas seguindo os padrões fiscais brasileiros
        </p>
      </div>

      {/* Content Section */}
      <div className="bg-white dark:bg-[#0F0F12] border border-gray-200 dark:border-[#1F1F23] rounded-xl shadow-sm">
        <div className="p-8">
          <Tabs defaultValue="services" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="services" className="flex items-center gap-2">
                <Wrench className="h-4 w-4" />
                NFS-e (Serviços)
              </TabsTrigger>
              <TabsTrigger value="sales" className="flex items-center gap-2">
                <ShoppingCart className="h-4 w-4" />
                NF-e (Vendas)
              </TabsTrigger>
            </TabsList>

            <TabsContent value="services" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Emissão de NFS-e
                  </CardTitle>
                  <CardDescription>
                    Emita Nota Fiscal de Serviços Eletrônica para atendimentos realizados
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <NFServiceEmission />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="sales" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Emissão de NF-e
                  </CardTitle>
                  <CardDescription>
                    Emita Nota Fiscal Eletrônica para vendas de produtos
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <NFSaleEmission />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
