export type UserRole = "admin" | "funcionario"

export interface User {
  id: string
  email: string | undefined
  role: UserRole
}
<<<<<<< HEAD

// Novas interfaces para funcionalidades avançadas
export interface Appointment {
  id: string
  client_id: string
  vehicle_id: string
  service_type: string
  scheduled_date: Date
  estimated_duration: number
  status: 'scheduled' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled'
  mechanic_id?: string
  notes?: string
  reminder_sent: boolean
  created_at: string
  updated_at: string
}

export interface Supplier {
  id: string
  name: string
  cnpj: string
  contact: string
  email: string
  phone: string
  address: string
  products: string[] // IDs dos produtos fornecidos
  payment_terms: string
  delivery_time: number
  rating: number
  active: boolean
  created_at: string
  updated_at: string
}

export interface FinancialTransaction {
  id: string
  type: 'income' | 'expense'
  category: 'sales' | 'services' | 'supplies' | 'salaries' | 'rent' | 'utilities' | 'taxes' | 'other'
  description: string
  amount: number
  due_date: Date
  payment_date?: Date
  status: 'pending' | 'paid' | 'overdue'
  supplier_id?: string
  client_id?: string
  invoice_number?: string
  created_at: string
  updated_at: string
}

export interface MaintenanceSchedule {
  id: string
  vehicle_id: string
  service_type: string
  interval_km: number
  interval_months: number
  last_service_date?: Date
  last_service_km?: number
  next_service_date: Date
  next_service_km: number
  status: 'active' | 'completed' | 'overdue'
  created_at: string
  updated_at: string
}

export interface Employee {
  id: string
  name: string
  cpf: string
  role: string
  salary: number
  commission_rate: number
  accumulated_commission?: number
  last_commission_reset?: string
  hire_date: Date
  specialties: string[]
  certifications: string[]
  performance_rating: number
  active: boolean
  created_at: string
  updated_at: string
}

export interface Notification {
  id: string
  type: 'appointment' | 'maintenance' | 'stock' | 'payment' | 'reminder'
  title: string
  message: string
  recipient_id: string
  sent_via: 'email' | 'sms' | 'whatsapp' | 'app'
  status: 'sent' | 'delivered' | 'read'
  scheduled_date?: Date
  created_at: string
}

export interface Vehicle {
  id: string
  client_id: string
  plate: string
  brand: string
  model: string
  year: number
  color: string
  chassis?: string
  mileage: number
  last_service_date?: Date
  next_service_date?: Date
  service_history: string[] // IDs dos serviços
  maintenance_schedule: string[] // IDs dos agendamentos de manutenção
  created_at: string
  updated_at: string
}
=======
>>>>>>> b3f8b29bf8b75072f51abb49124b7f76f126ff2e
