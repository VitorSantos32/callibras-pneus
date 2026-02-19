"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { SupplierModal } from "./supplier-modal"
import { DeleteSupplierDialog } from "./delete-supplier-dialog"
import { Plus, Edit, Trash2 } from "lucide-react"

interface FornecedoresClientProps {
  suppliers: any[]
  onRefresh?: () => void
}

export function FornecedoresClient({ suppliers: initialSuppliers, onRefresh }: FornecedoresClientProps) {
  const router = useRouter()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingSupplier, setEditingSupplier] = useState<any>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [supplierToDelete, setSupplierToDelete] = useState<any>(null)

  const handleNewSupplier = () => {
    setEditingSupplier(null)
    setIsModalOpen(true)
  }

  const handleEditSupplier = (supplier: any) => {
    setEditingSupplier(supplier)
    setIsModalOpen(true)
  }

  const handleDeleteSupplier = (supplier: any) => {
    setSupplierToDelete(supplier)
    setDeleteDialogOpen(true)
  }

  const handleSaveSupplier = async (supplierData: any) => {
    try {
      const { createClient } = await import("@/lib/supabase/client")
      const supabase = createClient()

      if (editingSupplier) {
        // Update existing supplier
        const { error } = await supabase
          .from("suppliers")
          .update(supplierData)
          .eq("id", editingSupplier.id)

        if (error) throw error
      } else {
        // Create new supplier
        const { error } = await supabase
          .from("suppliers")
          .insert([supplierData])

        if (error) throw error
      }

      setIsModalOpen(false)
      setEditingSupplier(null)

      // Refresh automático da página
      if (onRefresh) {
        onRefresh()
      } else {
        router.refresh()
      }
    } catch (error) {
      console.error("Erro ao salvar fornecedor:", error)
    }
  }

  const handleConfirmDelete = async () => {
    if (supplierToDelete) {
      try {
        const { createClient } = await import("@/lib/supabase/client")
        const supabase = createClient()

        const { error } = await supabase
          .from("suppliers")
          .delete()
          .eq("id", supplierToDelete.id)

        if (error) throw error

        setDeleteDialogOpen(false)
        setSupplierToDelete(null)

        // Refresh automático da página
        if (onRefresh) {
          onRefresh()
        } else {
          router.refresh()
        }
      } catch (error) {
        console.error("Erro ao excluir fornecedor:", error)
      }
    }
  }

  const handleCloseDeleteDialog = () => {
    setDeleteDialogOpen(false)
    setSupplierToDelete(null)
  }

  // Render different content based on suppliers length
  if (initialSuppliers.length === 1) {
    // Single supplier actions (for individual supplier cards)
    const supplier = initialSuppliers[0]
    return (
      <>
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleEditSupplier(supplier)}
        >
          <Edit className="h-3 w-3 mr-1" />
          Editar
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleDeleteSupplier(supplier)}
        >
          <Trash2 className="h-3 w-3 mr-1" />
          Excluir
        </Button>

        <SupplierModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          supplier={editingSupplier}
          onSave={handleSaveSupplier}
        />

        <DeleteSupplierDialog
          isOpen={deleteDialogOpen}
          onClose={handleCloseDeleteDialog}
          onConfirm={handleConfirmDelete}
          supplier={supplierToDelete}
        />
      </>
    )
  }

  // Header actions (when suppliers array has multiple items or is empty)
  return (
    <>
      <Button size="sm" onClick={handleNewSupplier}>
        <Plus className="h-4 w-4 mr-2" />
        Novo Fornecedor
      </Button>

      <SupplierModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        supplier={editingSupplier}
        onSave={handleSaveSupplier}
      />

      <DeleteSupplierDialog
        isOpen={deleteDialogOpen}
        onClose={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
        supplier={supplierToDelete}
      />
    </>
  )
}
