"use client"

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"

interface DeleteTransactionDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  transaction: any
}

export function DeleteTransactionDialog({ isOpen, onClose, onConfirm, transaction }: DeleteTransactionDialogProps) {
  if (!transaction) return null

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value)
  }

  const getCategoryText = (category: string) => {
    const categories: Record<string, string> = {
      sales: 'Vendas',
      services: 'Serviços',
      supplies: 'Insumos',
      salaries: 'Salários',
      rent: 'Aluguel',
      utilities: 'Contas',
      taxes: 'Impostos',
      other: 'Outros'
    }
    return categories[category] || category
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir Transação</AlertDialogTitle>
          <AlertDialogDescription>
            Tem certeza que deseja excluir esta transação financeira?
            <br />
            <br />
            <strong>Detalhes da transação:</strong>
            <br />
            • Tipo: {transaction.type === 'income' ? 'Receita' : 'Despesa'}
            <br />
            • Categoria: {getCategoryText(transaction.category)}
            <br />
            • Descrição: {transaction.description}
            <br />
            • Valor: {formatCurrency(transaction.amount)}
            <br />
            • Data de Vencimento: {new Date(transaction.due_date).toLocaleDateString('pt-BR')}
            {transaction.payment_date && (
              <>
                <br />
                • Data de Pagamento: {new Date(transaction.payment_date).toLocaleDateString('pt-BR')}
              </>
            )}
            <br />
            <br />
            <span className="text-red-600 font-medium">
              Esta ação não pode ser desfeita e removerá permanentemente a transação financeira.
            </span>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onClose}>
            Manter Transação
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            Excluir Transação
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
