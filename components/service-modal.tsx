"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { Plus, Trash2, UserCog } from "lucide-react"

interface Employee {
  id: string
  name: string
  role: string
  commission_rate: number
  active: boolean
}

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
  service_type: string
  mechanics?: MechanicEntry[]
  total_commission?: number
}

interface ServiceModalProps {
  service: Service | null
  isOpen: boolean
  onClose: () => void
  canEdit: boolean
}

export function ServiceModal({ service, isOpen, onClose, canEdit }: ServiceModalProps) {
  const [formData, setFormData] = useState({
    client_name: "",
    client_phone: "",
    vehicle_model: "",
    vehicle_plate: "",
    vehicle_km: "",
    description: "",
    status: "pending",
    value: "",
    service_type: "",
  })
  const [mechanics, setMechanics] = useState<MechanicEntry[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  // Carregar lista de funcionários/mecânicos
  useEffect(() => {
    const loadEmployees = async () => {
      try {
        const { data, error } = await supabase
          .from("employees")
          .select("id, name, role, commission_rate, active")
          .eq("active", true)
          .order("name")

        if (error) {
          console.warn("Erro ao buscar funcionários:", error)
          setEmployees([
            { id: "mock-1", name: "Carlos Silva", role: "Mecânico", commission_rate: 5, active: true },
            { id: "mock-2", name: "João Santos", role: "Mecânico", commission_rate: 5, active: true },
          ])
        } else {
          setEmployees(data || [])
        }
      } catch (err) {
        console.error("Erro ao carregar funcionários:", err)
      }
    }

    if (isOpen) {
      loadEmployees()
    }
  }, [isOpen, supabase])

  useEffect(() => {
    if (service) {
      setFormData({
        client_name: service.client_name,
        client_phone: service.client_phone,
        vehicle_model: service.vehicle_model || "",
        vehicle_plate: service.vehicle_plate || "",
        vehicle_km: service.vehicle_km?.toString() || "",
        description: service.description,
        status: service.status,
        value: service.value.toString(),
        service_type: service.service_type,
      })
      setMechanics(service.mechanics || [])
    } else {
      setFormData({
        client_name: "",
        client_phone: "",
        vehicle_model: "",
        vehicle_plate: "",
        vehicle_km: "",
        description: "",
        status: "pending",
        value: "",
        service_type: "",
      })
      setMechanics([])
    }
    setError(null)
  }, [service, isOpen])

  // Adicionar novo mecânico
  const addMechanic = () => {
    setMechanics([
      ...mechanics,
      {
        id: "",
        name: "",
        service_description: "",
        commission_rate: 0,
        commission_value: 0,
      },
    ])
  }

  // Remover mecânico
  const removeMechanic = (index: number) => {
    setMechanics(mechanics.filter((_, i) => i !== index))
  }

  // Atualizar mecânico
  const updateMechanic = (index: number, field: keyof MechanicEntry, value: string | number) => {
    const updated = [...mechanics]
    
    if (field === "id") {
      const selectedEmployee = employees.find((e) => e.id === value)
      if (selectedEmployee) {
        updated[index] = {
          ...updated[index],
          id: selectedEmployee.id,
          name: selectedEmployee.name,
          commission_rate: selectedEmployee.commission_rate,
          commission_value: 0,
        }
      }
    } else if (field === "commission_rate") {
      const rate = Number(value) || 0
      updated[index] = {
        ...updated[index],
        commission_rate: rate,
      }
    } else if (field === "commission_value") {
      updated[index] = {
        ...updated[index],
        commission_value: Number(value) || 0,
      }
    } else if (field === "service_description") {
      updated[index] = {
        ...updated[index],
        service_description: String(value),
      }
    }
    
    setMechanics(updated)
  }

  // Calcular total de comissões
  const totalCommission = mechanics.reduce((sum, m) => sum + (m.commission_value || 0), 0)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) throw new Error("Usuário não autenticado")

      const serviceData = {
        client_name: formData.client_name,
        client_phone: formData.client_phone,
        vehicle_model: formData.vehicle_model || null,
        vehicle_plate: formData.vehicle_plate || null,
        vehicle_km: formData.vehicle_km ? Number.parseInt(formData.vehicle_km) : null,
        description: formData.description,
        status: formData.status,
        value: Number.parseFloat(formData.value),
        service_type: formData.service_type,
        mechanics: mechanics.filter((m) => m.id), // Apenas mecânicos selecionados
        total_commission: totalCommission,
      }

      if (service && canEdit) {
        const { error } = await supabase.from("services").update(serviceData).eq("id", service.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from("services").insert([serviceData])
        if (error) throw error
      }

      router.refresh()
      onClose()
    } catch (error: unknown) {
      console.error("[v0] Erro ao salvar atendimento:", error)
      setError(error instanceof Error ? error.message : "Erro ao salvar atendimento")
    } finally {
      setIsLoading(false)
    }
  }

  const isEditMode = !!service
  const isReadOnly = isEditMode && !canEdit

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditMode ? (canEdit ? "Editar Atendimento" : "Visualizar Atendimento") : "Novo Atendimento"}
          </DialogTitle>
          <DialogDescription>
            {isEditMode
              ? canEdit
                ? "Atualize as informações do atendimento"
                : "Visualize as informações do atendimento"
              : "Registre um novo atendimento"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-3 p-3 border rounded-lg bg-muted/50">
            <h3 className="text-sm font-semibold text-foreground">Informações do Cliente</h3>
            <div className="space-y-2">
              <Input
                placeholder="Nome completo *"
                value={formData.client_name}
                onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                required
                disabled={isReadOnly}
              />
              <Input
                placeholder="Telefone *"
                value={formData.client_phone}
                onChange={(e) => setFormData({ ...formData, client_phone: e.target.value })}
                required
                disabled={isReadOnly}
              />
            </div>
          </div>

          <div className="space-y-3 p-3 border rounded-lg bg-muted/50">
            <h3 className="text-sm font-semibold text-foreground">Informações do Veículo</h3>
            <div className="grid grid-cols-2 gap-3">
              <Input
                placeholder="Placa"
                value={formData.vehicle_plate}
                onChange={(e) => setFormData({ ...formData, vehicle_plate: e.target.value })}
                disabled={isReadOnly}
              />
              <Input
                placeholder="Modelo"
                value={formData.vehicle_model}
                onChange={(e) => setFormData({ ...formData, vehicle_model: e.target.value })}
                disabled={isReadOnly}
              />
            </div>
            <Input
              type="number"
              placeholder="KM"
              value={formData.vehicle_km}
              onChange={(e) => setFormData({ ...formData, vehicle_km: e.target.value })}
              disabled={isReadOnly}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="service_type">Tipo de Serviço</Label>
            <Select
              value={formData.service_type}
              onValueChange={(value) => setFormData({ ...formData, service_type: value })}
              disabled={isReadOnly}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione o tipo de serviço *" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="alignment">Alinhamento</SelectItem>
                <SelectItem value="balancing">Balanceamento</SelectItem>
                <SelectItem value="tire_change">Troca de Pneus</SelectItem>
                <SelectItem value="tire_rotation">Rodízio de Pneus</SelectItem>
                <SelectItem value="tire_repair">Reparo de Pneus</SelectItem>
                <SelectItem value="suspension">Suspensão</SelectItem>
                <SelectItem value="oil_change">Troca de Óleo</SelectItem>
                <SelectItem value="other">Outros</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição Geral do Atendimento</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Descreva o atendimento de forma geral"
              rows={2}
              required
              disabled={isReadOnly}
            />
          </div>

          {/* Seção de Mecânicos - Múltiplos */}
          <div className="space-y-3 p-3 border rounded-lg bg-blue-50 dark:bg-blue-950/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserCog className="h-4 w-4 text-blue-600" />
                <h3 className="text-sm font-semibold text-foreground">Mecânicos e Comissões</h3>
              </div>
              {!isReadOnly && (
                <Button type="button" variant="outline" size="sm" onClick={addMechanic} className="gap-1 bg-transparent">
                  <Plus className="h-3 w-3" />
                  Adicionar Mecânico
                </Button>
              )}
            </div>

            {mechanics.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                Nenhum mecânico adicionado. Clique em "Adicionar Mecânico" para incluir.
              </p>
            ) : (
              <div className="space-y-3">
                {mechanics.map((mechanic, index) => (
                  <div key={index} className="p-3 bg-background rounded-lg border space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-muted-foreground">Mecânico {index + 1}</span>
                      {!isReadOnly && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeMechanic(index)}
                          className="h-6 w-6 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-2">
                      <Select
                        value={mechanic.id || "none"}
                        onValueChange={(value) => {
                          if (value !== "none") {
                            updateMechanic(index, "id", value)
                          }
                        }}
                        disabled={isReadOnly}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o mecânico" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">Selecione...</SelectItem>
                          {employees.map((employee) => (
                            <SelectItem key={employee.id} value={employee.id}>
                              {employee.name} - {employee.role} ({employee.commission_rate}%)
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <Input
                        placeholder="Serviço realizado por este mecânico"
                        value={mechanic.service_description}
                        onChange={(e) => updateMechanic(index, "service_description", e.target.value)}
                        disabled={isReadOnly}
                      />

                      <div className="space-y-1">
                        <Label className="text-xs">Valor da Comissao (R$)</Label>
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="R$ comissao"
                          value={mechanic.commission_value || ""}
                          onChange={(e) => updateMechanic(index, "commission_value", e.target.value)}
                          disabled={isReadOnly}
                          className="bg-green-50 dark:bg-green-900/20 font-medium"
                        />
                      </div>
                    </div>
                  </div>
                ))}

                {/* Total de comissões */}
                <div className="flex items-center justify-between p-2 bg-blue-100 dark:bg-blue-900/40 rounded-lg">
                  <span className="text-sm font-medium">Total de Comissões:</span>
                  <span className="text-lg font-bold text-blue-700 dark:text-blue-400">
                    {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(totalCommission)}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData({ ...formData, status: value })}
                disabled={isReadOnly}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pendente</SelectItem>
                  <SelectItem value="in_progress">Em Andamento</SelectItem>
                  <SelectItem value="completed">Concluído</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="value">Valor Total (R$)</Label>
              <Input
                id="value"
                type="number"
                step="0.01"
                value={formData.value}
                onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                required
                disabled={isReadOnly}
              />
            </div>
          </div>

          {error && (
            <div className="p-3 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg">
              {error}
            </div>
          )}

          <div className="flex gap-3 justify-end">
            <Button type="button" variant="outline" onClick={onClose} className="bg-transparent">
              {isReadOnly ? "Fechar" : "Cancelar"}
            </Button>
            {!isReadOnly && (
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Salvando..." : "Salvar"}
              </Button>
            )}
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
