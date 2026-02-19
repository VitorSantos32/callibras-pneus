"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"

interface EmployeeModalProps {
  isOpen: boolean
  onClose: () => void
  employee?: any
  onSave: (employee: any) => void
}

export function EmployeeModal({ isOpen, onClose, employee, onSave }: EmployeeModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    cpf: '',
    role: 'Mecânico',
    salary: '',
    commission_rate: '',
    hire_date: '',
    specialties: [] as string[],
    certifications: [] as string[],
    performance_rating: 3,
    active: true
  })

  useEffect(() => {
    if (employee) {
      setFormData({
        name: employee.name || '',
        cpf: employee.cpf || '',
        role: employee.role || 'Mecânico',
        salary: employee.salary?.toString() || '',
        commission_rate: employee.commission_rate?.toString() || '',
        hire_date: employee.hire_date || '',
        specialties: employee.specialties || [],
        certifications: employee.certifications || [],
        performance_rating: employee.performance_rating || 3,
        active: employee.active ?? true
      })
    } else {
      // Reset form for new employee
      setFormData({
        name: '',
        cpf: '',
        role: 'Mecânico',
        salary: '',
        commission_rate: '',
        hire_date: new Date().toISOString().split('T')[0],
        specialties: [],
        certifications: [],
        performance_rating: 3,
        active: true
      })
    }
  }, [employee, isOpen])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const employeeData = {
      name: formData.name,
      cpf: formData.cpf.replace(/\D/g, ''),
      role: formData.role,
      salary: parseFloat(formData.salary) || 0,
      commission_rate: parseFloat(formData.commission_rate) || 0,
      hire_date: formData.hire_date,
      specialties: formData.specialties.filter(s => s.trim() !== ''),
      certifications: formData.certifications.filter(c => c.trim() !== ''),
      performance_rating: formData.performance_rating,
      active: formData.active
    }
    onSave(employeeData)
  }

  const formatCPF = (value: string) => {
    const cleaned = value.replace(/\D/g, '')
    const match = cleaned.match(/^(\d{3})(\d{3})(\d{3})(\d{2})$/)
    if (match) {
      return `${match[1]}.${match[2]}.${match[3]}-${match[4]}`
    }
    return value
  }

  const handleCPFChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCPF(e.target.value)
    setFormData({ ...formData, cpf: formatted })
  }

  const addSpecialty = () => {
    setFormData({ ...formData, specialties: [...formData.specialties, ''] })
  }

  const updateSpecialty = (index: number, value: string) => {
    const newSpecialties = [...formData.specialties]
    newSpecialties[index] = value
    setFormData({ ...formData, specialties: newSpecialties })
  }

  const removeSpecialty = (index: number) => {
    const newSpecialties = formData.specialties.filter((_, i) => i !== index)
    setFormData({ ...formData, specialties: newSpecialties })
  }

  const addCertification = () => {
    setFormData({ ...formData, certifications: [...formData.certifications, ''] })
  }

  const updateCertification = (index: number, value: string) => {
    const newCertifications = [...formData.certifications]
    newCertifications[index] = value
    setFormData({ ...formData, certifications: newCertifications })
  }

  const removeCertification = (index: number) => {
    const newCertifications = formData.certifications.filter((_, i) => i !== index)
    setFormData({ ...formData, certifications: newCertifications })
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {employee ? 'Editar Funcionário' : 'Novo Funcionário'}
          </DialogTitle>
          <DialogDescription>
            Preencha as informações do funcionário abaixo.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4 p-4 border rounded-lg bg-muted/50">
            <h3 className="text-sm font-semibold">Informações Básicas</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome Completo *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Digite o nome completo"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cpf">CPF *</Label>
                <Input
                  id="cpf"
                  value={formData.cpf}
                  onChange={handleCPFChange}
                  placeholder="000.000.000-00"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="role">Cargo/Função *</Label>
                <Select value={formData.role} onValueChange={(value) => setFormData({ ...formData, role: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Mecânico">Mecânico</SelectItem>
                    <SelectItem value="Atendente">Atendente</SelectItem>
                    <SelectItem value="Gerente">Gerente</SelectItem>
                    <SelectItem value="Administrador">Administrador</SelectItem>
                    <SelectItem value="Outro">Outro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="hire_date">Data de Admissão *</Label>
                <Input
                  id="hire_date"
                  type="date"
                  value={formData.hire_date}
                  onChange={(e) => setFormData({ ...formData, hire_date: e.target.value })}
                  required
                />
              </div>
            </div>
          </div>

          {/* Salary Information */}
          <div className="space-y-4 p-4 border rounded-lg bg-muted/50">
            <h3 className="text-sm font-semibold">Informações Salariais</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="salary">Salário Base (R$) *</Label>
                <Input
                  id="salary"
                  type="number"
                  step="0.01"
                  value={formData.salary}
                  onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                  placeholder="2500.00"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="commission_rate">Taxa de Comissão (%)</Label>
                <Input
                  id="commission_rate"
                  type="number"
                  step="0.1"
                  value={formData.commission_rate}
                  onChange={(e) => setFormData({ ...formData, commission_rate: e.target.value })}
                  placeholder="5.0"
                />
              </div>
            </div>
          </div>

          {/* Specialties */}
          <div className="space-y-4 p-4 border rounded-lg bg-muted/50">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Especialidades</h3>
              <Button type="button" variant="outline" size="sm" onClick={addSpecialty}>
                Adicionar Especialidade
              </Button>
            </div>
            <div className="space-y-2">
              {formData.specialties.map((specialty, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={specialty}
                    onChange={(e) => updateSpecialty(index, e.target.value)}
                    placeholder="Ex: Troca de óleo, Alinhamento"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeSpecialty(index)}
                  >
                    Remover
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* Certifications */}
          <div className="space-y-4 p-4 border rounded-lg bg-muted/50">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Certificações</h3>
              <Button type="button" variant="outline" size="sm" onClick={addCertification}>
                Adicionar Certificação
              </Button>
            </div>
            <div className="space-y-2">
              {formData.certifications.map((certification, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={certification}
                    onChange={(e) => updateCertification(index, e.target.value)}
                    placeholder="Ex: Mecânico certificado, Especialista em suspensão"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeCertification(index)}
                  >
                    Remover
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* Performance and Status */}
          <div className="space-y-4 p-4 border rounded-lg bg-muted/50">
            <h3 className="text-sm font-semibold">Avaliação e Status</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="performance_rating">Avaliação de Performance (1-5)</Label>
                <Input
                  id="performance_rating"
                  type="number"
                  min="1"
                  max="5"
                  step="0.1"
                  value={formData.performance_rating}
                  onChange={(e) => setFormData({ ...formData, performance_rating: parseFloat(e.target.value) || 3 })}
                />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={formData.active ? 'active' : 'inactive'}
                  onValueChange={(value) => setFormData({ ...formData, active: value === 'active' })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Ativo</SelectItem>
                    <SelectItem value="inactive">Inativo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">
              {employee ? 'Salvar Alterações' : 'Cadastrar Funcionário'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
