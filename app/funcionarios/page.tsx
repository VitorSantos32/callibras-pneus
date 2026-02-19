"use client"

import { useState, useEffect } from "react"
import { Users, Plus, UserCheck, DollarSign, Star, Wrench, Edit, History, UserX, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { EmployeeModal } from "@/components/employee-modal"
import { createClient } from "@/lib/supabase/client"

export default function FuncionariosPage() {
  const [employees, setEmployees] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState<any>(null)
  const supabase = createClient()

  useEffect(() => {
    loadEmployees()
  }, [])

  const loadEmployees = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from("employees")
        .select("*")
        .order("hire_date", { ascending: false })

      if (error) {
        console.warn("Erro ao buscar funcionários:", error)
        // Dados mock como fallback
        setEmployees([
          {
            id: '1',
            name: 'Carlos Silva',
            cpf: '123.456.789-00',
            role: 'Mecânico',
            salary: 2500.00,
            commission_rate: 5.0,
            hire_date: '2023-01-15',
            specialties: ['Troca de óleo', 'Alinhamento', 'Balanceamento'],
            certifications: ['Mecânico certificado'],
            performance_rating: 4.8,
            active: true,
            services_this_month: 45
          }
        ])
      } else {
        setEmployees(data || [])
      }
    } catch (err) {
      console.error("Erro ao carregar funcionários:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleNewEmployee = () => {
    setEditingEmployee(null)
    setIsModalOpen(true)
  }

  const handleEditEmployee = (employee: any) => {
    setEditingEmployee(employee)
    setIsModalOpen(true)
  }

  const handleDemitirEmployee = async (employee: any) => {
    try {
      const { error } = await supabase
        .from("employees")
        .delete()
        .eq("id", employee.id)

      if (error) throw error

      await loadEmployees()
    } catch (error) {
      console.error("Erro ao excluir funcionário:", error)
    }
  }

  const handleResetCommission = async (employee: any) => {
    try {
      const { error } = await supabase
        .from("employees")
        .update({
          accumulated_commission: 0,
          last_commission_reset: new Date().toISOString()
        })
        .eq("id", employee.id)

      if (error) throw error

      await loadEmployees()
    } catch (error) {
      console.error("Erro ao resetar comissão:", error)
    }
  }

  const handleSaveEmployee = async (employeeData: any) => {
    try {
      if (editingEmployee) {
        const { error } = await supabase
          .from("employees")
          .update(employeeData)
          .eq("id", editingEmployee.id)

        if (error) throw error
      } else {
        const { error } = await supabase
          .from("employees")
          .insert([employeeData])

        if (error) throw error
      }

      await loadEmployees()
      setIsModalOpen(false)
      setEditingEmployee(null)
    } catch (error) {
      console.error("Erro ao salvar funcionário:", error)
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value)
  }

  const getRatingStars = (rating: number) => {
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 !== 0
    const emptyStars = 5 - Math.ceil(rating)

    return (
      <div className="flex items-center gap-1">
        {[...Array(fullStars)].map((_, i) => (
          <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
        ))}
        {hasHalfStar && <Star className="h-3 w-3 fill-yellow-400/50 text-yellow-400" />}
        {[...Array(emptyStars)].map((_, i) => (
          <Star key={i} className="h-3 w-3 text-gray-300" />
        ))}
        <span className="text-xs text-gray-500 ml-1">{rating.toFixed(1)}</span>
      </div>
    )
  }

  const totalEmployees = employees.length
  const activeEmployees = employees.filter(e => e.active).length
  const totalSalaries = employees.reduce((acc, emp) => acc + emp.salary, 0)
  const avgPerformance = employees.length > 0 ? employees.reduce((acc, emp) => acc + emp.performance_rating, 0) / employees.length : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Funcionários</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Gerencie sua equipe e controle de performance
          </p>
        </div>
        <Button size="sm" onClick={handleNewEmployee}>
          <Plus className="h-4 w-4 mr-2" />
          Novo Funcionário
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <Card className="bg-white dark:bg-[#0F0F12] border border-gray-200 dark:border-[#1F1F23]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Total de Funcionários</CardTitle>
            <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">{totalEmployees}</div>
            <p className="text-xs text-gray-500 dark:text-gray-400">cadastrados</p>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-[#0F0F12] border border-gray-200 dark:border-[#1F1F23]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Ativos</CardTitle>
            <UserCheck className="h-4 w-4 text-green-600 dark:text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">{activeEmployees}</div>
            <p className="text-xs text-gray-500 dark:text-gray-400">funcionários</p>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-[#0F0F12] border border-gray-200 dark:border-[#1F1F23]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Folha Salarial</CardTitle>
            <DollarSign className="h-4 w-4 text-purple-600 dark:text-purple-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">{formatCurrency(totalSalaries)}</div>
            <p className="text-xs text-gray-500 dark:text-gray-400">mensal</p>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-[#0F0F12] border border-gray-200 dark:border-[#1F1F23]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Performance Média</CardTitle>
            <Star className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">{avgPerformance.toFixed(1)}</div>
            <p className="text-xs text-gray-500 dark:text-gray-400">estrelas</p>
          </CardContent>
        </Card>
      </div>

      {/* Employees List */}
      <div className="grid gap-4 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
        {employees.map((employee) => (
          <Card key={employee.id} className="bg-white dark:bg-[#0F0F12] border border-gray-200 dark:border-[#1F1F23]">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg text-gray-900 dark:text-white">{employee.name}</CardTitle>
                  <CardDescription className="text-sm text-gray-600 dark:text-gray-400">
                    {employee.role} • CPF: {employee.cpf}
                  </CardDescription>
                </div>
                <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                  employee.active
                    ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400'
                    : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400'
                }`}>
                  {employee.active ? 'Ativo' : 'Inativo'}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600 dark:text-gray-400">Salário</p>
                  <p className="font-medium text-gray-900 dark:text-white">{formatCurrency(employee.salary)}</p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400">Comissão</p>
                  <p className="text-lg font-bold text-green-600 dark:text-green-400">
                    {formatCurrency(employee.accumulated_commission || 0)}
                  </p>
                  {employee.accumulated_commission !== undefined && employee.accumulated_commission > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-xs mt-1 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                      onClick={() => handleResetCommission(employee)}
                    >
                      <RefreshCw className="h-3 w-3 mr-1" />
                      Resetar
                    </Button>
                  )}
                </div>
              </div>

              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">Especialidades</p>
                <div className="flex flex-wrap gap-1">
                  {employee.specialties.map((specialty, index) => (
                    <span key={index} className="inline-block px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400 text-xs rounded-full">
                      {specialty}
                    </span>
                  ))}
                </div>
              </div>

              {employee.certifications.length > 0 && (
                <div>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">Certificações</p>
                  <div className="flex flex-wrap gap-1">
                    {employee.certifications.map((cert, index) => (
                      <span key={index} className="inline-block px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400 text-xs rounded-full">
                        {cert}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600 dark:text-gray-400">Serviços/Mês</p>
                  <p className="font-medium text-gray-900 dark:text-white">{employee.services_this_month}</p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400">Admissão</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {new Date(employee.hire_date).toLocaleDateString('pt-BR')}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-[#2B2B30]">
                {getRatingStars(employee.performance_rating)}
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleEditEmployee(employee)}>
                    <Edit className="h-3 w-3 mr-1" />
                    Editar
                  </Button>
                  <Button variant="outline" size="sm">
                    <History className="h-3 w-3 mr-1" />
                    Histórico
                  </Button>
                  {employee.active && (
                    <Button variant="outline" size="sm" onClick={() => handleDemitirEmployee(employee)}>
                      <UserX className="h-3 w-3 mr-1" />
                      Demitir
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Employee Modal */}
      <EmployeeModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        employee={editingEmployee}
        onSave={handleSaveEmployee}
      />
    </div>
  )
}
