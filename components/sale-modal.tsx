"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

interface Sale {
  id: string
  client_name: string
  client_phone: string
  product_id: string
  quantity: number
  total_price: number
  payment_method: string
  vehicle_plate?: string
  vehicle_model?: string
  vehicle_km?: number
}

interface Product {
  id: string
  name: string
  price: number
  stock: number
}

interface SaleModalProps {
  sale: Sale | null
  products: Product[]
  isOpen: boolean
  onClose: () => void
  canEdit: boolean
}

export function SaleModal({ sale, products, isOpen, onClose, canEdit }: SaleModalProps) {
  const [formData, setFormData] = useState({
    client_name: "",
    client_phone: "",
    product_id: "",
    quantity: "1",
    payment_method: "pix",
    vehicle_plate: "",
    vehicle_model: "",
    vehicle_km: "",
  })
  const [totalPrice, setTotalPrice] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    if (sale) {
      setFormData({
        client_name: sale.client_name,
        client_phone: sale.client_phone,
        product_id: sale.product_id,
        quantity: sale.quantity.toString(),
        payment_method: sale.payment_method,
        vehicle_plate: sale.vehicle_plate || "",
        vehicle_model: sale.vehicle_model || "",
        vehicle_km: sale.vehicle_km?.toString() || "",
      })
      setTotalPrice(sale.total_price)
    } else {
      setFormData({
        client_name: "",
        client_phone: "",
        product_id: "",
        quantity: "1",
        payment_method: "pix",
        vehicle_plate: "",
        vehicle_model: "",
        vehicle_km: "",
      })
      setTotalPrice(0)
    }
    setError(null)
  }, [sale, isOpen])

  useEffect(() => {
    if (formData.product_id && formData.quantity) {
      const product = products.find((p) => p.id === formData.product_id)
      if (product) {
        setTotalPrice(product.price * Number.parseInt(formData.quantity))
      }
    }
  }, [formData.product_id, formData.quantity, products])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) throw new Error("Usuário não autenticado")

      const product = products.find((p) => p.id === formData.product_id)
      if (!product) throw new Error("Produto não encontrado")

      const quantity = Number.parseInt(formData.quantity)

      if (quantity > product.stock) {
        throw new Error(`Estoque insuficiente. Disponível: ${product.stock}`)
      }

      const saleData = {
        client_name: formData.client_name,
        client_phone: formData.client_phone,
        product_id: formData.product_id,
        product_name: product.name,
        quantity,
        unit_price: product.price,
        total_price: totalPrice,
        payment_method: formData.payment_method,
        vehicle_plate: formData.vehicle_plate || null,
        vehicle_model: formData.vehicle_model || null,
        vehicle_km: formData.vehicle_km ? Number.parseInt(formData.vehicle_km) : null,
      }

      if (sale && canEdit) {
        // Handle stock adjustment for sale edits
        const quantityDifference = quantity - sale.quantity

        // Update the sale first
        const { error } = await supabase.from("sales").update(saleData).eq("id", sale.id)
        if (error) throw error

        // Adjust stock based on quantity difference
        if (quantityDifference !== 0) {
          const { error: stockError } = await supabase
            .from("products")
            .update({ stock: product.stock - quantityDifference })
            .eq("id", formData.product_id)

          if (stockError) {
            console.error("Erro ao ajustar estoque:", stockError)
          }
        }
      } else {
        // Create new sale and decrease product stock
        const { error: saleError, data: saleResult } = await supabase.from("sales").insert([saleData]).select()
        if (saleError) throw saleError

        // Decrease product stock
        const { error: stockError } = await supabase
          .from("products")
          .update({ stock: product.stock - quantity })
          .eq("id", formData.product_id)

        if (stockError) {
          console.error("Erro ao atualizar estoque:", stockError)
          // Optionally rollback the sale if stock update fails
        }
      }

      router.refresh()
      onClose()
    } catch (error: unknown) {
      console.error("[v0] Erro ao salvar venda:", error)
      setError(error instanceof Error ? error.message : "Erro ao salvar venda")
    } finally {
      setIsLoading(false)
    }
  }

  const isEditMode = !!sale
  const isReadOnly = isEditMode && !canEdit

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditMode ? (canEdit ? "Editar Venda" : "Visualizar Venda") : "Nova Venda"}</DialogTitle>
          <DialogDescription>
            {isEditMode
              ? canEdit
                ? "Atualize as informações da venda"
                : "Visualize as informações da venda"
              : "Registre uma nova venda"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-3 p-3 border rounded-lg bg-muted">
            <h3 className="text-sm font-semibold text-foreground">Informações do Cliente</h3>
            <div className="space-y-2">
              <Input
                placeholder="Nome completo *"
                value={formData.client_name}
                onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                required
                disabled={isReadOnly}
              />
              <Input
                placeholder="Telefone *"
                value={formData.client_phone}
                onChange={(e) => setFormData({ ...formData, client_phone: e.target.value })}
                required
                disabled={isReadOnly}
              />
            </div>
          </div>

          <div className="space-y-3 p-3 border rounded-lg bg-muted">
            <h3 className="text-sm font-semibold text-foreground">Informações do Veículo</h3>
            <div className="grid grid-cols-2 gap-3">
              <Input
                placeholder="Placa"
                value={formData.vehicle_plate}
                onChange={(e) => setFormData({ ...formData, vehicle_plate: e.target.value })}
                disabled={isReadOnly}
              />
              <Input
                placeholder="Modelo"
                value={formData.vehicle_model}
                onChange={(e) => setFormData({ ...formData, vehicle_model: e.target.value })}
                disabled={isReadOnly}
              />
            </div>
            <Input
              type="number"
              placeholder="KM"
              value={formData.vehicle_km}
              onChange={(e) => setFormData({ ...formData, vehicle_km: e.target.value })}
              disabled={isReadOnly}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="product">Produto</Label>
            <Select
              value={formData.product_id}
              onValueChange={(value) => setFormData({ ...formData, product_id: value })}
              disabled={isReadOnly}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione um produto" />
              </SelectTrigger>
              <SelectContent>
                {products.map((product) => (
                  <SelectItem key={product.id} value={product.id}>
                    {product.name} - R$ {product.price.toFixed(2)} (Estoque: {product.stock})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantidade</Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                required
                disabled={isReadOnly}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="payment">Pagamento</Label>
              <Select
                value={formData.payment_method}
                onValueChange={(value) => setFormData({ ...formData, payment_method: value })}
                disabled={isReadOnly}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pix">PIX</SelectItem>
                  <SelectItem value="credit">Crédito</SelectItem>
                  <SelectItem value="debit">Débito</SelectItem>
                  <SelectItem value="cash">Dinheiro</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="p-4 bg-muted rounded-lg">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-foreground">Total:</span>
              <span className="text-2xl font-bold text-green-600 dark:text-green-400">
                {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(totalPrice)}
              </span>
            </div>
          </div>

          {error && <div className="p-3 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg">{error}</div>}

          <div className="flex gap-3 justify-end">
            <Button type="button" variant="outline" onClick={onClose}>
              {isReadOnly ? "Fechar" : "Cancelar"}
            </Button>
            {!isReadOnly && (
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Salvando..." : "Salvar"}
              </Button>
            )}
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
