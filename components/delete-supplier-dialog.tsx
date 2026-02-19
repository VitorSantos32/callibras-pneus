"use client"

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"

interface DeleteSupplierDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  supplier: any
}

export function DeleteSupplierDialog({ isOpen, onClose, onConfirm, supplier }: DeleteSupplierDialogProps) {
  if (!supplier) return null

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir Fornecedor</AlertDialogTitle>
          <AlertDialogDescription>
            Tem certeza que deseja excluir o fornecedor <strong>{supplier.name}</strong>?
            <br />
            <br />
            <strong>Detalhes do fornecedor:</strong>
            <br />
            • Nome: {supplier.name}
            <br />
            • CNPJ: {supplier.cnpj}
            <br />
            • Contato: {supplier.contact}
            <br />
            • E-mail: {supplier.email}
            <br />
            • Telefone: {supplier.phone}
            <br />
            • Avaliação: {supplier.rating}/5 estrelas
            <br />
            • Produtos: {supplier.products_count} produtos cadastrados
            <br />
            <br />
            <span className="text-red-600 font-medium">
              Esta ação não pode ser desfeita e removerá permanentemente o fornecedor e seus dados.
            </span>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onClose}>
            Manter Fornecedor
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            Excluir Fornecedor
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
