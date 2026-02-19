"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Plus, Pencil, Trash2, Users } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ClientModal } from "@/components/client-modal"

interface Client {
  id: string
  name: string
  email: string | null
  phone: string
  address: string | null
  created_at: string
}

interface ClientsListProps {
  clients: Client[]
  canEdit: boolean
  canDelete: boolean
}

export function ClientsList({ clients, canEdit, canDelete }: ClientsListProps) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)

  const handleEdit = (client: Client) => {
    if (!canEdit) return
    setSelectedClient(client)
    setIsModalOpen(true)
  }

  const handleAdd = () => {
    setSelectedClient(null)
    setIsModalOpen(true)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-BR")
  }

  return (
    <>
      <Card className="border-0 shadow-lg card-hover bg-card/50 backdrop-blur">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="font-bold text-xl">Lista de Clientes</CardTitle>
            <CardDescription className="mt-1">{clients.length} clientes cadastrados</CardDescription>
          </div>
          <Button
            onClick={handleAdd}
            className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
          >
            <Plus className="h-4 w-4" />
            Novo Cliente
          </Button>
        </CardHeader>
        <CardContent>
          {clients.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="p-4 bg-primary/5 rounded-full mb-4">
                <Users className="h-10 w-10 text-primary" />
              </div>
              <h3 className="text-lg font-bold text-foreground">Nenhum cliente cadastrado</h3>
              <p className="text-foreground/60 mt-1 mb-6">Comece adicionando seu primeiro cliente</p>
              <Button
                onClick={handleAdd}
                className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
              >
                <Plus className="h-4 w-4" />
                Adicionar Cliente
              </Button>
            </div>
          ) : (
            <div className="rounded-lg border border-border/50 overflow-hidden">
              <Table>
                <TableHeader className="bg-secondary/50">
                  <TableRow className="border-border/50 hover:bg-secondary/50">
                    <TableHead className="font-bold text-foreground/80">Nome</TableHead>
                    <TableHead className="font-bold text-foreground/80">Email</TableHead>
                    <TableHead className="font-bold text-foreground/80">Telefone</TableHead>
                    <TableHead className="font-bold text-foreground/80">Endereço</TableHead>
                    <TableHead className="font-bold text-foreground/80">Data de Cadastro</TableHead>
                    <TableHead className="text-right font-bold text-foreground/80">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {clients.map((client) => (
                    <TableRow key={client.id} className="border-border/50 hover:bg-secondary/30 transition-colors">
                      <TableCell className="font-semibold text-foreground">{client.name}</TableCell>
                      <TableCell className="text-foreground/70">{client.email || "-"}</TableCell>
                      <TableCell className="text-foreground/70">{client.phone}</TableCell>
                      <TableCell className="max-w-xs truncate text-foreground/70">{client.address || "-"}</TableCell>
                      <TableCell className="text-foreground/70 font-medium">{formatDate(client.created_at)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {canEdit && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEdit(client)}
                              className="hover:bg-primary/10 hover:text-primary"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                          )}
                          {canDelete && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="hover:bg-destructive/10 hover:text-destructive text-destructive/70"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <ClientModal
        client={selectedClient}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        canEdit={canEdit}
      />
    </>
  )
}
