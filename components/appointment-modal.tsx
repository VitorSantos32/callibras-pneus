"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"

interface AppointmentModalProps {
  isOpen: boolean
  onClose: () => void
  appointment?: any
  onSave: (appointment: any) => void
}

export function AppointmentModal({ isOpen, onClose, appointment, onSave }: AppointmentModalProps) {
  const [formData, setFormData] = useState({
    client_name: '',
    service_type: '',
    scheduled_date: '',
    estimated_duration: 60,
    status: 'scheduled',
    vehicle_plate: '',
    vehicle_model: '',
    vehicle_km: ''
  })

  useEffect(() => {
    if (appointment) {
      setFormData({
        client_name: appointment.client_name || '',
        service_type: appointment.service_type || '',
        scheduled_date: appointment.scheduled_date || '',
        estimated_duration: appointment.estimated_duration || 60,
        status: appointment.status || 'scheduled',
        vehicle_plate: appointment.vehicle_plate || '',
        vehicle_model: appointment.vehicle_model || '',
        vehicle_km: appointment.vehicle_km?.toString() || ''
      })
    } else {
      // Reset form for new appointment
      setFormData({
        client_name: '',
        service_type: '',
        scheduled_date: new Date().toISOString().split('T')[0],
        estimated_duration: 60,
        status: 'scheduled',
        vehicle_plate: '',
        vehicle_model: '',
        vehicle_km: ''
      })
    }
  }, [appointment, isOpen])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
    onClose()
  }



  const mechanics = [
    'Carlos Silva',
    'Roberto Santos',
    'Ana Oliveira',
    'João Pereira'
  ]

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>
            {appointment ? 'Editar Agendamento' : 'Novo Agendamento'}
          </DialogTitle>
          <DialogDescription>
            Preencha as informações do agendamento abaixo.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="client_name">Nome do Cliente *</Label>
              <Input
                id="client_name"
                value={formData.client_name}
                onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                placeholder="Digite o nome do cliente"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="service_type">Tipo de Serviço *</Label>
              <Input
                id="service_type"
                value={formData.service_type}
                onChange={(e) => setFormData({ ...formData, service_type: e.target.value })}
                placeholder="Ex: Troca de óleo, Revisão completa"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="scheduled_date">Data do Agendamento *</Label>
              <Input
                id="scheduled_date"
                type="date"
                value={formData.scheduled_date}
                onChange={(e) => setFormData({ ...formData, scheduled_date: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="estimated_duration">Duração Estimada (min)</Label>
              <Input
                id="estimated_duration"
                type="number"
                value={formData.estimated_duration}
                onChange={(e) => setFormData({ ...formData, estimated_duration: parseInt(e.target.value) || 60 })}
                placeholder="60"
                min="15"
                max="480"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="vehicle_plate">Placa do Veículo</Label>
              <Input
                id="vehicle_plate"
                value={formData.vehicle_plate}
                onChange={(e) => setFormData({ ...formData, vehicle_plate: e.target.value.toUpperCase() })}
                placeholder="ABC-1234"
                maxLength={8}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="vehicle_model">Modelo do Veículo</Label>
              <Input
                id="vehicle_model"
                value={formData.vehicle_model}
                onChange={(e) => setFormData({ ...formData, vehicle_model: e.target.value })}
                placeholder="Honda Civic"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="vehicle_km">Quilometragem</Label>
              <Input
                id="vehicle_km"
                type="number"
                value={formData.vehicle_km}
                onChange={(e) => setFormData({ ...formData, vehicle_km: e.target.value })}
                placeholder="50000"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="scheduled">Agendado</SelectItem>
                <SelectItem value="confirmed">Confirmado</SelectItem>
                <SelectItem value="in_progress">Em Andamento</SelectItem>
                <SelectItem value="completed">Concluído</SelectItem>
                <SelectItem value="cancelled">Cancelado</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">
              {appointment ? 'Salvar Alterações' : 'Criar Agendamento'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
