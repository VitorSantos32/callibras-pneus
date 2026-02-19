"use client"

import { useState, useEffect } from "react"
import { Calendar, Clock, User, Car, Plus, Filter, Edit, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AppointmentModal } from "@/components/appointment-modal"
import { CancelAppointmentDialog } from "@/components/cancel-appointment-dialog"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

export default function AgendamentosPage() {
  const [appointments, setAppointments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    loadAppointments()
  }, [])

  const loadAppointments = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from("appointments")
        .select("*")
        .order("scheduled_date", { ascending: true })

      if (error) {
        console.warn("Erro ao buscar agendamentos:", error)
        // Dados mock como fallback
        setAppointments([
          {
            id: '1',
            client_name: 'João Silva',
            service_type: 'Troca de óleo',
            scheduled_date: new Date().toISOString().split('T')[0],
            estimated_duration: 60,
            status: 'confirmed'
          },
          {
            id: '2',
            client_name: 'Maria Santos',
            service_type: 'Revisão completa',
            scheduled_date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
            estimated_duration: 120,
            status: 'scheduled'
          }
        ])
      } else {
        setAppointments(data || [])
      }
    } catch (err) {
      console.error("Erro ao carregar agendamentos:", err)
    } finally {
      setLoading(false)
    }
  }

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingAppointment, setEditingAppointment] = useState<any>(null)
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false)
  const [appointmentToCancel, setAppointmentToCancel] = useState<any>(null)

  const handleNewAppointment = () => {
    setEditingAppointment(null)
    setIsModalOpen(true)
  }

  const handleEditAppointment = (appointment: any) => {
    setEditingAppointment(appointment)
    setIsModalOpen(true)
  }

  const handleConfirmAppointment = async (appointmentId: string) => {
    try {
      console.log("[DEBUG] Confirmando agendamento:", appointmentId)

      const { error } = await supabase
        .from("appointments")
        .update({ status: 'confirmed' })
        .eq("id", appointmentId)

      if (error) throw error

      console.log("[DEBUG] Agendamento confirmado com sucesso")

      // Refresh automático da página
      await loadAppointments()

    } catch (error) {
      console.error("[DEBUG] Erro ao confirmar agendamento:", error)
    }
  }

  const handleCancelAppointment = (appointment: any) => {
    setAppointmentToCancel(appointment)
    setCancelDialogOpen(true)
  }

  const handleConfirmCancel = async () => {
    if (appointmentToCancel) {
      try {
        console.log("[DEBUG] Excluindo agendamento:", appointmentToCancel.id)

        const { error } = await supabase
          .from("appointments")
          .delete()
          .eq("id", appointmentToCancel.id)

        if (error) throw error

        console.log("[DEBUG] Agendamento excluído com sucesso")

        // Refresh automático da página
        await loadAppointments()
        setCancelDialogOpen(false)
        setAppointmentToCancel(null)

      } catch (error) {
        console.error("[DEBUG] Erro ao excluir agendamento:", error)
      }
    }
  }

  const handleCloseCancelDialog = () => {
    setCancelDialogOpen(false)
    setAppointmentToCancel(null)
  }

  const handleSaveAppointment = async (appointmentData: any) => {
    try {
      console.log("[DEBUG] Salvando agendamento:", appointmentData)

      if (editingAppointment) {
        // Update existing appointment
        const { error } = await supabase
          .from("appointments")
          .update(appointmentData)
          .eq("id", editingAppointment.id)

        if (error) throw error
        console.log("[DEBUG] Agendamento atualizado com sucesso")
      } else {
        // Create new appointment
        const { error } = await supabase
          .from("appointments")
          .insert([appointmentData])

        if (error) throw error
        console.log("[DEBUG] Agendamento criado com sucesso")
      }

      // Refresh automático da página
      await loadAppointments()
      setIsModalOpen(false)
      setEditingAppointment(null)

    } catch (error) {
      console.error("[DEBUG] Erro ao salvar agendamento:", error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400'
      case 'scheduled': return 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400'
      case 'cancelled': return 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400'
      default: return 'bg-gray-100 dark:bg-gray-900/30 text-gray-800 dark:text-gray-400'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'confirmed': return 'Confirmado'
      case 'scheduled': return 'Agendado'
      case 'cancelled': return 'Cancelado'
      default: return status
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Agendamentos</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Gerencie os agendamentos de serviços da oficina
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-2" />
            Filtrar
          </Button>
          <Button size="sm" onClick={handleNewAppointment}>
            <Plus className="h-4 w-4 mr-2" />
            Novo Agendamento
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <Card className="bg-white dark:bg-[#0F0F12] border border-gray-200 dark:border-[#1F1F23]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Hoje</CardTitle>
            <Calendar className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {appointments.filter(a => a.scheduled_date === new Date().toISOString().split('T')[0]).length}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">agendamentos</p>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-[#0F0F12] border border-gray-200 dark:border-[#1F1F23]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Amanhã</CardTitle>
            <Clock className="h-4 w-4 text-green-600 dark:text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {appointments.filter(a => a.scheduled_date === new Date(Date.now() + 86400000).toISOString().split('T')[0]).length}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">agendamentos</p>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-[#0F0F12] border border-gray-200 dark:border-[#1F1F23]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Esta Semana</CardTitle>
            <Calendar className="h-4 w-4 text-purple-600 dark:text-purple-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {appointments.length}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">agendamentos</p>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-[#0F0F12] border border-gray-200 dark:border-[#1F1F23]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Taxa de Comparecimento</CardTitle>
            <User className="h-4 w-4 text-orange-600 dark:text-orange-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">95%</div>
            <p className="text-xs text-gray-500 dark:text-gray-400">últimos 30 dias</p>
          </CardContent>
        </Card>
      </div>

      {/* Appointments List */}
      <Card className="bg-white dark:bg-[#0F0F12] border border-gray-200 dark:border-[#1F1F23]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
            <Calendar className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            Próximos Agendamentos
          </CardTitle>
          <CardDescription className="text-gray-600 dark:text-gray-400">
            Lista de agendamentos confirmados e pendentes
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {appointments.map((appointment) => (
              <div key={appointment.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-[#1F1F23] rounded-lg border border-gray-200 dark:border-[#2B2B30]">
                <div className="flex items-center gap-4">
                  <div className="flex flex-col items-center">
                    <div className="text-lg font-bold text-gray-900 dark:text-white">
                      {new Date(appointment.scheduled_date).getDate()}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 uppercase">
                      {new Date(appointment.scheduled_date).toLocaleDateString('pt-BR', { month: 'short' })}
                    </div>
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <User className="h-4 w-4 text-gray-400" />
                      <span className="font-medium text-gray-900 dark:text-white">{appointment.client_name}</span>
                    </div>
                    <div className="flex items-center gap-2 mb-1">
                      <Car className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {appointment.vehicle_plate && appointment.vehicle_model
                          ? `${appointment.vehicle_plate} - ${appointment.vehicle_model}`
                          : appointment.vehicle_plate || appointment.vehicle_model || 'N/A'
                        }
                        {appointment.vehicle_km && ` (${appointment.vehicle_km}km)`}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {new Date(appointment.scheduled_date).toLocaleDateString('pt-BR')} - {appointment.estimated_duration}min
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-900 dark:text-white mb-1">
                      {appointment.service_type}
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                      Duração: {appointment.estimated_duration}min
                    </div>
                    <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(appointment.status)}`}>
                      {getStatusText(appointment.status)}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleEditAppointment(appointment)}>
                      <Edit className="h-3 w-3 mr-1" />
                      Editar
                    </Button>
                    {appointment.status === 'scheduled' && (
                      <Button variant="outline" size="sm" onClick={() => handleConfirmAppointment(appointment.id)}>
                        Confirmar
                      </Button>
                    )}
                    {appointment.status !== 'cancelled' && (
                      <Button variant="outline" size="sm" onClick={() => handleCancelAppointment(appointment)}>
                        <Trash2 className="h-3 w-3 mr-1" />
                        Excluir
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Appointment Modal */}
      <AppointmentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        appointment={editingAppointment}
        onSave={handleSaveAppointment}
      />

      {/* Cancel Appointment Dialog */}
      <CancelAppointmentDialog
        isOpen={cancelDialogOpen}
        onClose={handleCloseCancelDialog}
        onConfirm={handleConfirmCancel}
        appointment={appointmentToCancel}
      />
    </div>
  )
}
