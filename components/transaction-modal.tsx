"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"

interface TransactionModalProps {
  isOpen: boolean
  onClose: () => void
  transaction?: any
  onSave: (transaction: any) => void
}

export function TransactionModal({ isOpen, onClose, transaction, onSave }: TransactionModalProps) {
  const [formData, setFormData] = useState({
    type: 'income',
    category: 'sales',
    description: '',
    amount: '',
    due_date: '',
    payment_date: '',
    status: 'pending'
  })

  useEffect(() => {
    if (transaction) {
      setFormData({
        type: transaction.type || 'income',
        category: transaction.category || 'sales',
        description: transaction.description || '',
        amount: transaction.amount?.toString() || '',
        due_date: transaction.due_date || '',
        payment_date: transaction.payment_date || '',
        status: transaction.status || 'pending'
      })
    } else {
      // Reset form for new transaction
      setFormData({
        type: 'income',
        category: 'sales',
        description: '',
        amount: '',
        due_date: new Date().toISOString().split('T')[0],
        payment_date: '',
        status: 'pending'
      })
    }
  }, [transaction, isOpen])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const transactionData = {
      type: formData.type,
      category: formData.category,
      description: formData.description,
      amount: parseFloat(formData.amount) || 0,
      due_date: formData.due_date,
      payment_date: formData.payment_date || null,
      status: formData.status,
      // REMOVIDO: client_name e supplier_name (campos não existem na tabela)
    }
    onSave(transactionData)
    onClose()
  }

  const incomeCategories = [
    'sales',
    'services',
    'other'
  ]

  const expenseCategories = [
    'supplies',
    'salaries',
    'rent',
    'utilities',
    'taxes',
    'other'
  ]

  const currentCategories = formData.type === 'income' ? incomeCategories : expenseCategories

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>
            {transaction ? 'Editar Transação' : 'Nova Transação'}
          </DialogTitle>
          <DialogDescription>
            Preencha as informações da transação financeira abaixo.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="type">Tipo *</Label>
              <Select value={formData.type} onValueChange={(value) => {
                setFormData({
                  ...formData,
                  type: value,
                  category: value === 'income' ? 'sales' : 'supplies'
                })
              }}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="income">Receita</SelectItem>
                  <SelectItem value="expense">Despesa</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Categoria *</Label>
              <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {currentCategories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category === 'sales' ? 'Vendas' :
                       category === 'services' ? 'Serviços' :
                       category === 'supplies' ? 'Insumos' :
                       category === 'salaries' ? 'Salários' :
                       category === 'rent' ? 'Aluguel' :
                       category === 'utilities' ? 'Contas' :
                       category === 'taxes' ? 'Impostos' :
                       'Outros'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Descreva a transação financeira"
              required
              rows={2}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Valor (R$) *</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                placeholder="0,00"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status *</Label>
              <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pendente</SelectItem>
                  <SelectItem value="paid">Pago</SelectItem>
                  <SelectItem value="overdue">Vencido</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="due_date">Data de Vencimento *</Label>
              <Input
                id="due_date"
                type="date"
                value={formData.due_date}
                onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="payment_date">Data de Pagamento</Label>
              <Input
                id="payment_date"
                type="date"
                value={formData.payment_date}
                onChange={(e) => setFormData({ ...formData, payment_date: e.target.value })}
              />
            </div>
          </div>



          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">
              {transaction ? 'Salvar Alterações' : 'Criar Transação'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
