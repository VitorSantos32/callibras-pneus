"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { Search, FileText, Calculator, CheckCircle } from "lucide-react"
import { NFViewer } from "./nf-viewer"

interface Service {
  id: string
  client_name: string
  client_phone: string
  description: string
  status: string
  value: number
  service_type: string
  created_at: string
  vehicle_model?: string
  vehicle_plate?: string
}

interface CompanyData {
  cnpj: string
  razao_social: string
  nome_fantasia: string
  endereco: string
  numero: string
  complemento?: string
  bairro: string
  cidade: string
  uf: string
  cep: string
  telefone: string
  email: string
}

export function NFServiceEmission() {
  const [services, setServices] = useState<Service[]>([])
  const [selectedService, setSelectedService] = useState<Service | null>(null)
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [showNFViewer, setShowNFViewer] = useState(false)
  const [emittedNFData, setEmittedNFData] = useState<any>(null)
  const [companyData, setCompanyData] = useState<CompanyData>({
    cnpj: "00.983.753/0001-64",
    razao_social: "CALIBRA COMERCIAL DE PNEUS LTDA",
    nome_fantasia: "Calibra Pneus",
    endereco: "Avenida João Goulart",
    numero: "12",
    complemento: "",
    bairro: "Centro",
    cidade: "Jequié",
    uf: "BA",
    cep: "45200-070",
    telefone: "(73) 3525-0000",
    email: "contato@calibrapneus.com.br"
  })

  const [nfData, setNfData] = useState({
    serie: "1",
    data_emissao: new Date().toISOString().split('T')[0],
    tomador_tipo: "cpf", // cpf ou cnpj
    tomador_cpf_cnpj: "",
    tomador_nome: "",
    tomador_email: "",
    tomador_endereco: "",
    tomador_numero: "",
    tomador_bairro: "",
    tomador_cidade: "",
    tomador_uf: "",
    tomador_cep: "",
    discriminacao: "",
    codigo_servico: "17.05", // Código LC 116/2003 para serviços de manutenção de veículos
    valor_servicos: 0,
    valor_deducoes: 0,
    base_calculo: 0,
    aliquota: 2.0, // 2% para SP
    valor_iss: 0,
    valor_total: 0
  })

  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    fetchServices()
  }, [])

  useEffect(() => {
    if (selectedService) {
      setNfData(prev => ({
        ...prev,
        tomador_nome: selectedService.client_name,
        discriminacao: selectedService.description,
        valor_servicos: selectedService.value,
        base_calculo: selectedService.value,
        valor_iss: (selectedService.value * prev.aliquota) / 100,
        valor_total: selectedService.value
      }))
    }
  }, [selectedService])

  useEffect(() => {
    const baseCalculo = nfData.valor_servicos - nfData.valor_deducoes
    const valorIss = (baseCalculo * nfData.aliquota) / 100
    setNfData(prev => ({
      ...prev,
      base_calculo: baseCalculo,
      valor_iss: valorIss,
      valor_total: baseCalculo + valorIss
    }))
  }, [nfData.valor_servicos, nfData.valor_deducoes, nfData.aliquota])

  const fetchServices = async () => {
    try {
      const { data, error } = await supabase
        .from("services")
        .select("*")
        .eq("status", "completed")
        .order("created_at", { ascending: false })

      if (error) throw error
      setServices(data || [])
    } catch (error) {
      console.error("Erro ao buscar atendimentos:", error)
    }
  }

  const filteredServices = services.filter(service =>
    service.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    service.description.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleEmitirNF = async () => {
    if (!selectedService) return

    setLoading(true)
    try {
      // Aqui seria integrada com a API de emissão de NFS-e
      // Por enquanto, apenas simula a emissão
      await new Promise(resolve => setTimeout(resolve, 2000))

      // Criar dados da NF para exibição
      const nfDataToShow = {
        tipo: 'nfse' as const,
        numero: '000001', // Número fictício
        serie: nfData.serie || '1',
        data_emissao: nfData.data_emissao || new Date().toISOString().split('T')[0],
        emitente: {
          cnpj: companyData.cnpj,
          razao_social: companyData.razao_social,
          nome_fantasia: companyData.nome_fantasia,
          endereco: companyData.endereco,
          numero: companyData.numero,
          complemento: companyData.complemento,
          bairro: companyData.bairro,
          cidade: companyData.cidade,
          uf: companyData.uf,
          cep: companyData.cep,
          ie: '', // NFS-e geralmente não tem IE do prestador
          telefone: companyData.telefone,
          email: companyData.email
        },
        destinatario: {
          tipo: nfData.tomador_tipo as 'cpf' | 'cnpj',
          cpf_cnpj: nfData.tomador_cpf_cnpj,
          nome: nfData.tomador_nome,
          endereco: nfData.tomador_endereco,
          numero: nfData.tomador_numero,
          bairro: nfData.tomador_bairro,
          cidade: nfData.tomador_cidade,
          uf: nfData.tomador_uf,
          cep: nfData.tomador_cep,
          ie: '' // Para pessoa física, geralmente vazio
        },
        itens: [], // NFS-e geralmente não tem itens detalhados como NF-e
        totais: {
          valor_servicos: nfData.valor_servicos,
          valor_deducoes: nfData.valor_deducoes,
          base_calculo: nfData.base_calculo,
          aliquota_iss: nfData.aliquota,
          valor_iss: nfData.valor_iss,
          valor_total: nfData.valor_total
        },
        discriminacao: nfData.discriminacao,
        informacoes_adicionais: `Código do serviço: ${nfData.codigo_servico} - LC 116/2003`
      }

      setEmittedNFData(nfDataToShow)
      setShowNFViewer(true)
    } catch (error) {
      console.error("Erro ao emitir NF:", error)
      alert("Erro ao emitir NF")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Seleção do Atendimento */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Selecionar Atendimento
          </CardTitle>
          <CardDescription>
            Escolha um atendimento concluído para emitir a NFS-e
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por cliente ou descrição..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="grid gap-2 max-h-60 overflow-y-auto">
            {filteredServices.map((service) => (
              <div
                key={service.id}
                className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                  selectedService?.id === service.id
                    ? "border-primary bg-primary/5"
                    : "border-border hover:bg-muted"
                }`}
                onClick={() => setSelectedService(service)}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium">{service.client_name}</p>
                    <p className="text-sm text-muted-foreground">{service.description}</p>
                    <p className="text-sm text-muted-foreground">
                      {service.vehicle_model && `${service.vehicle_model} - `}{service.vehicle_plate}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">
                      R$ {service.value.toFixed(2)}
                    </p>
                    <Badge variant={service.status === "completed" ? "default" : "secondary"}>
                      {service.status === "completed" ? "Concluído" : "Pendente"}
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {selectedService && (
        <>
          {/* Dados da Empresa (Prestador) */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Dados do Prestador
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="cnpj">CNPJ</Label>
                <Input id="cnpj" value={companyData.cnpj} disabled />
              </div>
              <div>
                <Label htmlFor="razao_social">Razão Social</Label>
                <Input id="razao_social" value={companyData.razao_social} disabled />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="endereco">Endereço</Label>
                <Input
                  id="endereco"
                  value={`${companyData.endereco}, ${companyData.numero} ${companyData.complemento || ""}`}
                  disabled
                />
              </div>
            </CardContent>
          </Card>

          {/* Dados do Tomador */}
          <Card>
            <CardHeader>
              <CardTitle>Dados do Tomador</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="tomador_tipo">Tipo</Label>
                  <Select
                    value={nfData.tomador_tipo}
                    onValueChange={(value) => setNfData(prev => ({ ...prev, tomador_tipo: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cpf">Pessoa Física (CPF)</SelectItem>
                      <SelectItem value="cnpj">Pessoa Jurídica (CNPJ)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="md:col-span-2">
                  <Label htmlFor="tomador_cpf_cnpj">
                    {nfData.tomador_tipo === "cpf" ? "CPF" : "CNPJ"}
                  </Label>
                  <Input
                    id="tomador_cpf_cnpj"
                    value={nfData.tomador_cpf_cnpj}
                    onChange={(e) => setNfData(prev => ({ ...prev, tomador_cpf_cnpj: e.target.value }))}
                    placeholder={nfData.tomador_tipo === "cpf" ? "000.000.000-00" : "00.000.000/0000-00"}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="tomador_nome">Nome/Razão Social</Label>
                <Input
                  id="tomador_nome"
                  value={nfData.tomador_nome}
                  onChange={(e) => setNfData(prev => ({ ...prev, tomador_nome: e.target.value }))}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <Label htmlFor="tomador_endereco">Endereço</Label>
                  <Input
                    id="tomador_endereco"
                    value={nfData.tomador_endereco}
                    onChange={(e) => setNfData(prev => ({ ...prev, tomador_endereco: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="tomador_numero">Número</Label>
                  <Input
                    id="tomador_numero"
                    value={nfData.tomador_numero}
                    onChange={(e) => setNfData(prev => ({ ...prev, tomador_numero: e.target.value }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="tomador_bairro">Bairro</Label>
                  <Input
                    id="tomador_bairro"
                    value={nfData.tomador_bairro}
                    onChange={(e) => setNfData(prev => ({ ...prev, tomador_bairro: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="tomador_cidade">Cidade</Label>
                  <Input
                    id="tomador_cidade"
                    value={nfData.tomador_cidade}
                    onChange={(e) => setNfData(prev => ({ ...prev, tomador_cidade: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="tomador_uf">UF</Label>
                  <Input
                    id="tomador_uf"
                    value={nfData.tomador_uf}
                    onChange={(e) => setNfData(prev => ({ ...prev, tomador_uf: e.target.value }))}
                    maxLength={2}
                  />
                </div>
                <div>
                  <Label htmlFor="tomador_cep">CEP</Label>
                  <Input
                    id="tomador_cep"
                    value={nfData.tomador_cep}
                    onChange={(e) => setNfData(prev => ({ ...prev, tomador_cep: e.target.value }))}
                    placeholder="00000-000"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Detalhes do Serviço */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                Detalhes do Serviço
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="codigo_servico">Código do Serviço (LC 116/2003)</Label>
                <Input
                  id="codigo_servico"
                  value={nfData.codigo_servico}
                  onChange={(e) => setNfData(prev => ({ ...prev, codigo_servico: e.target.value }))}
                />
              </div>

              <div>
                <Label htmlFor="discriminacao">Discriminação dos Serviços</Label>
                <Textarea
                  id="discriminacao"
                  value={nfData.discriminacao}
                  onChange={(e) => setNfData(prev => ({ ...prev, discriminacao: e.target.value }))}
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="valor_servicos">Valor dos Serviços (R$)</Label>
                  <Input
                    id="valor_servicos"
                    type="number"
                    step="0.01"
                    value={nfData.valor_servicos}
                    onChange={(e) => setNfData(prev => ({ ...prev, valor_servicos: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
                <div>
                  <Label htmlFor="valor_deducoes">Deduções (R$)</Label>
                  <Input
                    id="valor_deducoes"
                    type="number"
                    step="0.01"
                    value={nfData.valor_deducoes}
                    onChange={(e) => setNfData(prev => ({ ...prev, valor_deducoes: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="base_calculo">Base de Cálculo (R$)</Label>
                  <Input
                    id="base_calculo"
                    value={nfData.base_calculo.toFixed(2)}
                    disabled
                  />
                </div>
                <div>
                  <Label htmlFor="aliquota">Alíquota ISS (%)</Label>
                  <Input
                    id="aliquota"
                    type="number"
                    step="0.01"
                    value={nfData.aliquota}
                    onChange={(e) => setNfData(prev => ({ ...prev, aliquota: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
                <div>
                  <Label htmlFor="valor_iss">Valor ISS (R$)</Label>
                  <Input
                    id="valor_iss"
                    value={nfData.valor_iss.toFixed(2)}
                    disabled
                  />
                </div>
              </div>

              <div className="bg-muted p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold">Valor Total (R$)</span>
                  <span className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {nfData.valor_total.toFixed(2)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Botão de Emissão */}
          <div className="flex justify-end">
            <Button
              onClick={handleEmitirNF}
              disabled={loading || !nfData.tomador_cpf_cnpj || !nfData.tomador_nome}
              className="flex items-center gap-2"
            >
              {loading ? (
                <>Processando...</>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4" />
                  Emitir NFS-e
                </>
              )}
            </Button>
          </div>
        </>
      )}

      {/* NF Viewer Modal */}
      {showNFViewer && emittedNFData && (
        <NFViewer
          nfData={emittedNFData}
          onClose={() => {
            setShowNFViewer(false)
            setEmittedNFData(null)
          }}
        />
      )}
    </div>
  )
}
