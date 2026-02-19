"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Trash2, Edit, Eye, Plus, Search } from "lucide-react"
import { SaleModal } from "@/components/sale-modal"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

interface Sale {
  id: string
  client_name: string
  client_phone: string
  product_id: string
  product_name: string
  quantity: number
  total_price: number
  created_at: string
  vehicle_plate?: string
  status?: string
  payment_method: string
}

interface SalesListProps {
  sales: Sale[]
  products: any[]
  canEdit: boolean
  canDelete: boolean
}

export function SalesList({ sales, products, canEdit, canDelete }: SalesListProps) {
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [saleToDelete, setSaleToDelete] = useState<Sale | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const supabase = createClient()
  const router = useRouter()

  const filteredSales = sales.filter((sale) => {
    const matchesSearch =
      sale.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sale.product_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sale.client_phone.includes(searchTerm)

    const matchesStatus = statusFilter === "all" || sale.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const handleViewSale = (sale: Sale) => {
    setSelectedSale(sale)
    setIsModalOpen(true)
  }

  const handleEditSale = (sale: Sale) => {
    if (!canEdit) return
    setSelectedSale(sale)
    setIsModalOpen(true)
  }

  const handleDeleteSale = (sale: Sale) => {
    if (!canDelete) return
    setSaleToDelete(sale)
    setIsDeleteDialogOpen(true)
  }

  const handleAddSale = () => {
    setSelectedSale(null)
    setIsModalOpen(true)
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-BR")
  }

  return (
    <>
      <Card className="bg-white dark:bg-[#0F0F12] border border-gray-200 dark:border-[#1F1F23] shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-xl font-semibold text-gray-900 dark:text-white">Vendas</CardTitle>
          {canEdit && (
            <Button onClick={handleAddSale} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Nova Venda
            </Button>
          )}
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Buscar por cliente, produto ou telefone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filtrar por status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os status</SelectItem>
                <SelectItem value="completed">Concluído</SelectItem>
                <SelectItem value="pending">Pendente</SelectItem>
                <SelectItem value="cancelled">Cancelado</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-md border border-gray-200 dark:border-[#1F1F23] overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50 dark:bg-[#1F1F23]">
                  <TableHead className="font-semibold text-gray-900 dark:text-white">Cliente</TableHead>
                  <TableHead className="font-semibold text-gray-900 dark:text-white">Produto</TableHead>
                  <TableHead className="font-semibold text-gray-900 dark:text-white">Qtd</TableHead>
                  <TableHead className="font-semibold text-gray-900 dark:text-white">Total</TableHead>
                  <TableHead className="font-semibold text-gray-900 dark:text-white">Data</TableHead>
                  <TableHead className="font-semibold text-gray-900 dark:text-white">Status</TableHead>
                  <TableHead className="font-semibold text-gray-900 dark:text-white">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSales.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-gray-500 dark:text-gray-400">
                      Nenhuma venda encontrada
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredSales.map((sale) => (
                    <TableRow key={sale.id} className="hover:bg-gray-50 dark:hover:bg-[#1F1F23]">
                      <TableCell className="font-medium text-gray-900 dark:text-white">
                        <div>
                          <p className="font-semibold">{sale.client_name}</p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">{sale.client_phone}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-gray-900 dark:text-white">
                        <div>
                          <p className="font-semibold">{sale.product_name}</p>
                          {sale.vehicle_plate && (
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              Placa: {sale.vehicle_plate}
                            </p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-gray-900 dark:text-white">{sale.quantity}</TableCell>
                      <TableCell className="font-semibold text-green-600 dark:text-green-400">
                        {formatCurrency(sale.total_price)}
                      </TableCell>
                      <TableCell className="text-gray-900 dark:text-white">{formatDate(sale.created_at)}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            sale.status === "completed"
                              ? "default"
                              : sale.status === "pending"
                              ? "secondary"
                              : "destructive"
                          }
                        >
                          {sale.status === "completed" ? "Concluído" : sale.status === "pending" ? "Pendente" : "Cancelado"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewSale(sale)}
                            className="h-8 w-8 p-0"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {canEdit && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditSale(sale)}
                              className="h-8 w-8 p-0"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          )}
                          {canDelete && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteSale(sale)}
                              className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <SaleModal
        sale={selectedSale}
        products={products}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        canEdit={canEdit}
      />

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir a venda de "{saleToDelete?.client_name}"? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={async () => {
              if (!saleToDelete) return

              try {
                // Delete the sale
                const { error: deleteError } = await supabase
                  .from("sales")
                  .delete()
                  .eq("id", saleToDelete.id)

                if (deleteError) throw deleteError

                // Restore product stock
                const product = products.find(p => p.id === saleToDelete.product_id)
                if (product) {
                  const { error: stockError } = await supabase
                    .from("products")
                    .update({ stock: product.stock + saleToDelete.quantity })
                    .eq("id", saleToDelete.product_id)

                  if (stockError) {
                    console.error("Erro ao restaurar estoque:", stockError)
                  }
                }

                router.refresh()
                setIsDeleteDialogOpen(false)
                setSaleToDelete(null)
              } catch (error) {
                console.error("Erro ao excluir venda:", error)
                alert("Erro ao excluir venda: " + (error instanceof Error ? error.message : "Erro desconhecido"))
              }
            }} className="bg-red-600 hover:bg-red-700">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
