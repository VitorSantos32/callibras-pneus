"use client"

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"

interface CancelAppointmentDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  appointment: any
}

export function CancelAppointmentDialog({ isOpen, onClose, onConfirm, appointment }: CancelAppointmentDialogProps) {
  if (!appointment) return null

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cancelar Agendamento</AlertDialogTitle>
          <AlertDialogDescription>
            Tem certeza que deseja cancelar o agendamento de <strong>{appointment.client_name}</strong>?
            <br />
            <br />
            <strong>Detalhes do agendamento:</strong>
            <br />
            • Cliente: {appointment.client_name}
            <br />
            • Veículo: {appointment.vehicle}
            <br />
            • Serviço: {appointment.service}
            <br />
            • Data: {appointment.date} às {appointment.time}
            <br />
            • Mecânico: {appointment.mechanic || 'Não definido'}
            <br />
            <br />
            <span className="text-red-600 font-medium">
              Esta ação não pode ser desfeita.
            </span>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onClose}>
            Manter Agendamento
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            Cancelar Agendamento
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
