"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Plus, Pencil, Trash2, Wrench, Search } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ServiceModal } from "@/components/service-modal"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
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

interface MechanicEntry {
  id: string
  name: string
  service_description: string
  commission_rate: number
  commission_value: number
}

interface Service {
  id: string
  client_name: string
  client_phone: string
  vehicle_model?: string
  vehicle_plate?: string
  vehicle_km?: number
  description: string
  status: string
  value: number
  created_at: string
  mechanics?: MechanicEntry[]
  total_commission?: number
}

interface ServicesListProps {
  services: Service[]
  canEdit: boolean
  canDelete: boolean
}

export function ServicesList({ services, canEdit, canDelete }: ServicesListProps) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedService, setSelectedService] = useState<Service | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [serviceToDelete, setServiceToDelete] = useState<Service | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleEdit = (service: Service) => {
    if (!canEdit) return
    setSelectedService(service)
    setIsModalOpen(true)
  }

  const handleAdd = () => {
    setSelectedService(null)
    setIsModalOpen(true)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-BR")
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value)
  }

  const statusLabels: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> =
    {
      pending: { label: "Pendente", variant: "secondary" },
      in_progress: { label: "Em Andamento", variant: "default" },
      completed: { label: "Concluído", variant: "outline" },
    }

  const filteredServices = services.filter((service) => {
    const query = searchQuery.toLowerCase()
    return (
      service.client_name?.toLowerCase().includes(query) ||
      service.client_phone?.toLowerCase().includes(query) ||
      service.vehicle_plate?.toLowerCase().includes(query)
    )
  })

  const handleDelete = async () => {
    if (!serviceToDelete) return

    setIsDeleting(true)
    try {
      const { error } = await supabase.from("services").delete().eq("id", serviceToDelete.id)

      if (error) throw error

      router.refresh()
      setDeleteDialogOpen(false)
      setServiceToDelete(null)
    } catch (error) {
      console.error("[v0] Erro ao deletar atendimento:", error)
      alert("Erro ao deletar atendimento: " + (error instanceof Error ? error.message : "Erro desconhecido"))
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <>
      <Card className="border-0 shadow-lg">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Lista de Atendimentos</CardTitle>
            <CardDescription>{filteredServices.length} atendimentos registrados</CardDescription>
          </div>
          <Button onClick={handleAdd} className="gap-2">
            <Plus className="h-4 w-4" />
            Novo Atendimento
          </Button>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <Input
                placeholder="Buscar por nome, telefone ou placa..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {filteredServices.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Wrench className="h-16 w-16 text-zinc-300 mb-4" />
              <h3 className="text-lg font-semibold text-zinc-900">
                {searchQuery ? "Nenhum atendimento encontrado" : "Nenhum atendimento registrado"}
              </h3>
              <p className="text-zinc-600 mt-1 mb-4">
                {searchQuery ? "Tente ajustar sua busca" : "Comece registrando o primeiro atendimento"}
              </p>
              {!searchQuery && (
                <Button onClick={handleAdd} className="gap-2">
                  <Plus className="h-4 w-4" />
                  Novo Atendimento
                </Button>
              )}
            </div>
          ) : (
            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Telefone</TableHead>
                    <TableHead>Placa</TableHead>
                    <TableHead>Modelo</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead>Mecânico</TableHead>
                    <TableHead>Comissão</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Valor</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredServices.map((service) => (
                    <TableRow key={service.id}>
                      <TableCell>{formatDate(service.created_at)}</TableCell>
                      <TableCell className="font-medium">{service.client_name}</TableCell>
                      <TableCell>{service.client_phone}</TableCell>
                      <TableCell>{service.vehicle_plate || "-"}</TableCell>
                      <TableCell>{service.vehicle_model || "-"}</TableCell>
                      <TableCell className="max-w-xs truncate">{service.description}</TableCell>
                      <TableCell>
                        {service.mechanics && service.mechanics.length > 0 ? (
                          <div className="flex flex-col gap-1">
                            {service.mechanics.map((mechanic, idx) => (
                              <div key={idx} className="text-xs">
                                <span className="font-medium text-foreground">{mechanic.name}</span>
                                {mechanic.service_description && (
                                  <span className="text-muted-foreground ml-1">({mechanic.service_description})</span>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {service.mechanics && service.mechanics.length > 0 ? (
                          <div className="flex flex-col gap-1">
                            {service.mechanics.map((mechanic, idx) => (
                              <div key={idx} className="text-xs">
                                <span className="font-medium text-blue-600 dark:text-blue-400">
                                  {formatCurrency(mechanic.commission_value)}
                                </span>
                              </div>
                            ))}
                            {service.mechanics.length > 1 && (
                              <div className="border-t pt-1 mt-1">
                                <span className="font-bold text-blue-700 dark:text-blue-300">
                                  Total: {formatCurrency(service.total_commission || 0)}
                                </span>
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusLabels[service.status]?.variant || "secondary"}>
                          {statusLabels[service.status]?.label || service.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-semibold text-green-600">{formatCurrency(service.value)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {canEdit && (
                            <Button variant="ghost" size="sm" onClick={() => handleEdit(service)}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                          )}
                          {canDelete && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                              onClick={() => {
                                setServiceToDelete(service)
                                setDeleteDialogOpen(true)
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <ServiceModal
        service={selectedService}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        canEdit={canEdit}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este atendimento? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} disabled={isDeleting} className="bg-red-600 hover:bg-red-700">
              {isDeleting ? "Excluindo..." : "Excluir"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
