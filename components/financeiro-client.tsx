"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { TransactionModal } from "./transaction-modal"
import { DeleteTransactionDialog } from "./delete-transaction-dialog"
import { Plus, Edit, Eye, Trash2, Filter } from "lucide-react"

interface FinanceiroClientProps {
  transactions: any[]
  onTransactionUpdate?: () => void
}

export function FinanceiroClient({ transactions, onTransactionUpdate }: FinanceiroClientProps) {
  const router = useRouter()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState<any>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [transactionToDelete, setTransactionToDelete] = useState<any>(null)

  const handleNewTransaction = () => {
    setEditingTransaction(null)
    setIsModalOpen(true)
  }

  const handleEditTransaction = (transaction: any) => {
    setEditingTransaction(transaction)
    setIsModalOpen(true)
  }

  const handleDeleteTransaction = (transaction: any) => {
    setTransactionToDelete(transaction)
    setDeleteDialogOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (transactionToDelete) {
      try {
        const { createClient } = await import("@/lib/supabase/client")
        const supabase = createClient()

        const { error } = await supabase
          .from("financial_transactions")
          .delete()
          .eq("id", transactionToDelete.id)

        if (error) throw error

        setDeleteDialogOpen(false)
        setTransactionToDelete(null)

        // Refresh automático da página
        if (onTransactionUpdate) {
          onTransactionUpdate()
        } else {
          router.refresh()
        }
      } catch (error) {
        console.error("Erro ao excluir transação:", error)
      }
    }
  }

  const handleCloseDeleteDialog = () => {
    setDeleteDialogOpen(false)
    setTransactionToDelete(null)
  }

  const handleSaveTransaction = async (transactionData: any) => {
    console.log("[DEBUG] Iniciando salvamento de transação financeira")
    console.log("[DEBUG] Dados recebidos:", transactionData)

    try {
      const { createClient } = await import("@/lib/supabase/client")
      const supabase = createClient()

      console.log("[DEBUG] Cliente Supabase criado")

      if (editingTransaction) {
        console.log("[DEBUG] Fazendo UPDATE da transação:", editingTransaction.id)
        const { error, data } = await supabase
          .from("financial_transactions")
          .update(transactionData)
          .eq("id", editingTransaction.id)

        console.log("[DEBUG] Resultado UPDATE:", { error, data })
        if (error) throw error
      } else {
        console.log("[DEBUG] Fazendo INSERT da transação")
        const { error, data } = await supabase
          .from("financial_transactions")
          .insert([transactionData])

        console.log("[DEBUG] Resultado INSERT:", { error, data })
        if (error) throw error
      }

      console.log("[DEBUG] Salvamento concluído com sucesso")
      setIsModalOpen(false)
      setEditingTransaction(null)

      // Refresh automático da página
      if (onTransactionUpdate) {
        console.log("[DEBUG] Chamando onTransactionUpdate")
        onTransactionUpdate()
      } else {
        console.log("[DEBUG] Fazendo router.refresh")
        router.refresh()
      }
    } catch (error) {
      console.error("[DEBUG] Erro ao salvar transação:", error)
      console.error("[DEBUG] Detalhes do erro:", {
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined
      })
    }
  }

  // Sempre mostrar os botões principais do header
  return (
    <>
      <div className="flex gap-3">
        <Button variant="outline" size="sm">
          <Filter className="h-4 w-4 mr-2" />
          Filtrar
        </Button>
        <Button size="sm" onClick={handleNewTransaction}>
          <Plus className="h-4 w-4 mr-2" />
          Nova Transação
        </Button>
      </div>

      <TransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        transaction={editingTransaction}
        onSave={handleSaveTransaction}
      />

      <DeleteTransactionDialog
        isOpen={deleteDialogOpen}
        onClose={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
        transaction={transactionToDelete}
      />
    </>
  )
}

// Componente separado para ações de transações individuais
interface TransactionActionsProps {
  transaction: any
  onTransactionUpdate?: () => void
}

export function TransactionActions({ transaction, onTransactionUpdate }: TransactionActionsProps) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState<any>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [transactionToDelete, setTransactionToDelete] = useState<any>(null)

  const handleEditTransaction = (transaction: any) => {
    setEditingTransaction(transaction)
    setIsModalOpen(true)
  }

  const handleDeleteTransaction = (transaction: any) => {
    setTransactionToDelete(transaction)
    setDeleteDialogOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (transactionToDelete) {
      try {
        const { createClient } = await import("@/lib/supabase/client")
        const supabase = createClient()

        const { error } = await supabase
          .from("financial_transactions")
          .delete()
          .eq("id", transactionToDelete.id)

        if (error) throw error

        setDeleteDialogOpen(false)
        setTransactionToDelete(null)

        // Refresh automático da página
        if (onTransactionUpdate) {
          onTransactionUpdate()
        } else {
          window.location.reload()
        }
      } catch (error) {
        console.error("Erro ao excluir transação:", error)
      }
    }
  }

  const handleCloseDeleteDialog = () => {
    setDeleteDialogOpen(false)
    setTransactionToDelete(null)
  }

  const handleSaveTransaction = async (transactionData: any) => {
    try {
      const { createClient } = await import("@/lib/supabase/client")
      const supabase = createClient()

      if (editingTransaction) {
        const { error } = await supabase
          .from("financial_transactions")
          .update(transactionData)
          .eq("id", editingTransaction.id)

        if (error) throw error
      } else {
        const { error } = await supabase
          .from("financial_transactions")
          .insert([transactionData])

        if (error) throw error
      }

      setIsModalOpen(false)
      setEditingTransaction(null)

      if (onTransactionUpdate) {
        onTransactionUpdate()
      } else {
        window.location.reload()
      }
    } catch (error) {
      console.error("Erro ao salvar transação:", error)
    }
  }

  return (
    <>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={() => handleEditTransaction(transaction)}>
          <Edit className="h-3 w-3 mr-1" />
          Editar
        </Button>
        <Button variant="outline" size="sm" onClick={() => handleEditTransaction(transaction)}>
          <Eye className="h-3 w-3 mr-1" />
          Detalhes
        </Button>
        <Button variant="outline" size="sm" onClick={() => handleDeleteTransaction(transaction)}>
          <Trash2 className="h-3 w-3 mr-1" />
          Excluir
        </Button>
      </div>

      <TransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        transaction={editingTransaction}
        onSave={handleSaveTransaction}
      />

      <DeleteTransactionDialog
        isOpen={deleteDialogOpen}
        onClose={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
        transaction={transactionToDelete}
      />
    </>
  )
}
