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
import { Search, FileText, Calculator, CheckCircle, Package } from "lucide-react"
import { NFViewer } from "./nf-viewer"

interface Sale {
  id: string
  client_name: string
  client_phone: string
  product_name: string
  quantity: number
  unit_price: number
  total_price: number
  payment_method: string
  created_at: string
  vehicle_model?: string
  vehicle_plate?: string
}

interface Product {
  id: string
  name: string
  price: number
  stock: number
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
  ie: string // Inscrição Estadual
  im?: string // Inscrição Municipal
}

interface NFItem {
  numero_item: number
  codigo: string
  descricao: string
  ncm: string
  cfop: string
  unidade: string
  quantidade: number
  valor_unitario: number
  valor_total: number
  valor_desconto?: number
}

export function NFSaleEmission() {
  const [sales, setSales] = useState<Sale[]>([])
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null)
  const [products, setProducts] = useState<Product[]>([])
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
    email: "contato@calibrapneus.com.br",
    ie: "123.456.789.012",
    im: "12.345.678-9"
  })

  const [nfData, setNfData] = useState({
    destinatario_tipo: "cpf", // cpf ou cnpj
    destinatario_cpf_cnpj: "",
    destinatario_nome: "",
    destinatario_email: "",
    destinatario_endereco: "",
    destinatario_numero: "",
    destinatario_bairro: "",
    destinatario_cidade: "",
    destinatario_uf: "",
    destinatario_cep: "",
    destinatario_ie: "", // Inscrição Estadual do destinatário
    finalidade: "1", // 1 - NF-e normal
    tipo_operacao: "1", // 0 - Entrada, 1 - Saída
    natureza_operacao: "VENDA DE MERCADORIA",
    serie: "1",
    numero_nf: "",
    data_emissao: new Date().toISOString().split('T')[0],
    data_saida: new Date().toISOString().split('T')[0],
    hora_saida: new Date().toTimeString().split(' ')[0].substring(0, 5),
    modalidade_frete: "0", // 0 - Por conta do emitente
    transportadora_cnpj: "",
    transportadora_nome: "",
    transportadora_ie: "",
    transportadora_endereco: "",
    transportadora_cidade: "",
    transportadora_uf: "",
    veiculo_placa: "",
    veiculo_uf: "",
    volume_quantidade: "",
    volume_especie: "",
    volume_marca: "",
    volume_numero: "",
    volume_peso_liquido: "",
    volume_peso_bruto: "",
    informacoes_adicionais: "",
    valor_frete: 0,
    valor_seguro: 0,
    valor_desconto: 0,
    valor_outras_despesas: 0,
    valor_total_produtos: 0,
    valor_total_nota: 0,
    valor_icms: 0,
    valor_ipi: 0,
    valor_pis: 0,
    valor_cofins: 0
  })

  const [nfItems, setNfItems] = useState<NFItem[]>([])

  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    fetchSales()
    fetchProducts()
  }, [])

  useEffect(() => {
    if (selectedSale) {
      // Preencher dados do destinatário
      setNfData(prev => ({
        ...prev,
        destinatario_nome: selectedSale.client_name,
        valor_total_produtos: selectedSale.total_price,
        valor_total_nota: selectedSale.total_price
      }))

      // Criar item da NF
      const item: NFItem = {
        numero_item: 1,
        codigo: "001", // Código interno do produto
        descricao: selectedSale.product_name,
        ncm: "4011.10.00", // NCM para pneus
        cfop: "5102", // CFOP para venda de mercadoria
        unidade: "UN",
        quantidade: selectedSale.quantity,
        valor_unitario: selectedSale.unit_price,
        valor_total: selectedSale.total_price
      }
      setNfItems([item])
    }
  }, [selectedSale])

  useEffect(() => {
    // Recalcular totais quando items mudam
    const totalProdutos = nfItems.reduce((sum, item) => sum + item.valor_total, 0)
    const totalDesconto = nfItems.reduce((sum, item) => sum + (item.valor_desconto || 0), 0)

    setNfData(prev => ({
      ...prev,
      valor_total_produtos: totalProdutos,
      valor_desconto: totalDesconto,
      valor_total_nota: totalProdutos - totalDesconto + prev.valor_frete + prev.valor_seguro + prev.valor_outras_despesas
    }))
  }, [nfItems, nfData.valor_frete, nfData.valor_seguro, nfData.valor_outras_despesas])

  const fetchSales = async () => {
    try {
      const { data, error } = await supabase
        .from("sales")
        .select("*")
        .order("created_at", { ascending: false })

      if (error) throw error
      setSales(data || [])
    } catch (error) {
      console.error("Erro ao buscar vendas:", error)
    }
  }

  const fetchProducts = async () => {
    try {
      const { data, error } = await supabase
        .from("products")
        .select("*")

      if (error) throw error
      setProducts(data || [])
    } catch (error) {
      console.error("Erro ao buscar produtos:", error)
    }
  }

  const filteredSales = sales.filter(sale =>
    sale.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sale.product_name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleEmitirNF = async () => {
    if (!selectedSale) return

    setLoading(true)
    try {
      // Aqui seria integrada com a API de emissão de NF-e
      // Por enquanto, apenas simula a emissão
      await new Promise(resolve => setTimeout(resolve, 2000))

      // Criar dados da NF para exibição
      const nfDataToShow = {
        tipo: 'nfe' as const,
        numero: '000001', // Número fictício
        serie: nfData.serie,
        data_emissao: nfData.data_emissao,
        data_saida: nfData.data_saida,
        hora_saida: nfData.hora_saida,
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
          ie: companyData.ie,
          telefone: companyData.telefone,
          email: companyData.email
        },
        destinatario: {
          tipo: nfData.destinatario_tipo as 'cpf' | 'cnpj',
          cpf_cnpj: nfData.destinatario_cpf_cnpj,
          nome: nfData.destinatario_nome,
          endereco: nfData.destinatario_endereco,
          numero: nfData.destinatario_numero,
          bairro: nfData.destinatario_bairro,
          cidade: nfData.destinatario_cidade,
          uf: nfData.destinatario_uf,
          cep: nfData.destinatario_cep,
          ie: nfData.destinatario_ie
        },
        itens: nfItems,
        totais: {
          valor_produtos: nfData.valor_total_produtos,
          valor_frete: nfData.valor_frete,
          valor_seguro: nfData.valor_seguro,
          valor_desconto: nfData.valor_desconto,
          valor_total: nfData.valor_total_nota
        },
        informacoes_adicionais: nfData.informacoes_adicionais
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
      {/* Seleção da Venda */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Selecionar Venda
          </CardTitle>
          <CardDescription>
            Escolha uma venda para emitir a NF-e
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por cliente ou produto..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="grid gap-2 max-h-60 overflow-y-auto">
            {filteredSales.map((sale) => (
              <div
                key={sale.id}
                className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                  selectedSale?.id === sale.id
                    ? "border-primary bg-primary/5"
                    : "border-border hover:bg-muted"
                }`}
                onClick={() => setSelectedSale(sale)}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium">{sale.client_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {sale.product_name} - {sale.quantity} un x R$ {sale.unit_price.toFixed(2)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {sale.vehicle_model && `${sale.vehicle_model} - `}{sale.vehicle_plate}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">
                      R$ {sale.total_price.toFixed(2)}
                    </p>
                    <Badge variant="default">
                      {sale.payment_method.toUpperCase()}
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {selectedSale && (
        <>
          {/* Dados da Empresa (Emitente) */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Dados do Emitente
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="cnpj">CNPJ</Label>
                <Input id="cnpj" value={companyData.cnpj} disabled />
              </div>
              <div>
                <Label htmlFor="ie">Inscrição Estadual</Label>
                <Input id="ie" value={companyData.ie} disabled />
              </div>
              <div>
                <Label htmlFor="razao_social">Razão Social</Label>
                <Input id="razao_social" value={companyData.razao_social} disabled />
              </div>
              <div>
                <Label htmlFor="nome_fantasia">Nome Fantasia</Label>
                <Input id="nome_fantasia" value={companyData.nome_fantasia} disabled />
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

          {/* Dados do Destinatário */}
          <Card>
            <CardHeader>
              <CardTitle>Dados do Destinatário</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="destinatario_tipo">Tipo</Label>
                  <Select
                    value={nfData.destinatario_tipo}
                    onValueChange={(value) => setNfData(prev => ({ ...prev, destinatario_tipo: value }))}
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
                  <Label htmlFor="destinatario_cpf_cnpj">
                    {nfData.destinatario_tipo === "cpf" ? "CPF" : "CNPJ"}
                  </Label>
                  <Input
                    id="destinatario_cpf_cnpj"
                    value={nfData.destinatario_cpf_cnpj}
                    onChange={(e) => setNfData(prev => ({ ...prev, destinatario_cpf_cnpj: e.target.value }))}
                    placeholder={nfData.destinatario_tipo === "cpf" ? "000.000.000-00" : "00.000.000/0000-00"}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="destinatario_nome">Nome/Razão Social</Label>
                  <Input
                    id="destinatario_nome"
                    value={nfData.destinatario_nome}
                    onChange={(e) => setNfData(prev => ({ ...prev, destinatario_nome: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="destinatario_ie">Inscrição Estadual</Label>
                  <Input
                    id="destinatario_ie"
                    value={nfData.destinatario_ie}
                    onChange={(e) => setNfData(prev => ({ ...prev, destinatario_ie: e.target.value }))}
                    placeholder="Isento ou número da IE"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <Label htmlFor="destinatario_endereco">Endereço</Label>
                  <Input
                    id="destinatario_endereco"
                    value={nfData.destinatario_endereco}
                    onChange={(e) => setNfData(prev => ({ ...prev, destinatario_endereco: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="destinatario_numero">Número</Label>
                  <Input
                    id="destinatario_numero"
                    value={nfData.destinatario_numero}
                    onChange={(e) => setNfData(prev => ({ ...prev, destinatario_numero: e.target.value }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="destinatario_bairro">Bairro</Label>
                  <Input
                    id="destinatario_bairro"
                    value={nfData.destinatario_bairro}
                    onChange={(e) => setNfData(prev => ({ ...prev, destinatario_bairro: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="destinatario_cidade">Cidade</Label>
                  <Input
                    id="destinatario_cidade"
                    value={nfData.destinatario_cidade}
                    onChange={(e) => setNfData(prev => ({ ...prev, destinatario_cidade: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="destinatario_uf">UF</Label>
                  <Input
                    id="destinatario_uf"
                    value={nfData.destinatario_uf}
                    onChange={(e) => setNfData(prev => ({ ...prev, destinatario_uf: e.target.value }))}
                    maxLength={2}
                  />
                </div>
                <div>
                  <Label htmlFor="destinatario_cep">CEP</Label>
                  <Input
                    id="destinatario_cep"
                    value={nfData.destinatario_cep}
                    onChange={(e) => setNfData(prev => ({ ...prev, destinatario_cep: e.target.value }))}
                    placeholder="00000-000"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Produtos/Serviços */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Produtos/Serviços
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Código</th>
                      <th className="text-left p-2">Descrição</th>
                      <th className="text-left p-2">NCM</th>
                      <th className="text-left p-2">CFOP</th>
                      <th className="text-left p-2">UN</th>
                      <th className="text-right p-2">Qtd</th>
                      <th className="text-right p-2">Vlr Unit</th>
                      <th className="text-right p-2">Vlr Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {nfItems.map((item) => (
                      <tr key={item.numero_item} className="border-b">
                        <td className="p-2">{item.codigo}</td>
                        <td className="p-2">{item.descricao}</td>
                        <td className="p-2">{item.ncm}</td>
                        <td className="p-2">{item.cfop}</td>
                        <td className="p-2">{item.unidade}</td>
                        <td className="p-2 text-right">{item.quantidade}</td>
                        <td className="p-2 text-right">R$ {item.valor_unitario.toFixed(2)}</td>
                        <td className="p-2 text-right">R$ {item.valor_total.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Totais */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                Totais da NF-e
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="valor_frete">Valor do Frete (R$)</Label>
                  <Input
                    id="valor_frete"
                    type="number"
                    step="0.01"
                    value={nfData.valor_frete}
                    onChange={(e) => setNfData(prev => ({ ...prev, valor_frete: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
                <div>
                  <Label htmlFor="valor_seguro">Valor do Seguro (R$)</Label>
                  <Input
                    id="valor_seguro"
                    type="number"
                    step="0.01"
                    value={nfData.valor_seguro}
                    onChange={(e) => setNfData(prev => ({ ...prev, valor_seguro: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="valor_total_produtos">Valor Total dos Produtos</Label>
                  <Input
                    id="valor_total_produtos"
                    value={`R$ ${nfData.valor_total_produtos.toFixed(2)}`}
                    disabled
                  />
                </div>
                <div>
                  <Label htmlFor="valor_desconto">Valor do Desconto</Label>
                  <Input
                    id="valor_desconto"
                    value={`R$ ${nfData.valor_desconto.toFixed(2)}`}
                    disabled
                  />
                </div>
                <div>
                  <Label htmlFor="valor_total_nota">Valor Total da Nota</Label>
                  <Input
                    id="valor_total_nota"
                    value={`R$ ${nfData.valor_total_nota.toFixed(2)}`}
                    disabled
                  />
                </div>
              </div>

              <div className="bg-muted p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold">Valor Total da NF-e</span>
                  <span className="text-2xl font-bold text-green-600 dark:text-green-400">
                    R$ {nfData.valor_total_nota.toFixed(2)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Informações Adicionais */}
          <Card>
            <CardHeader>
              <CardTitle>Informações Adicionais</CardTitle>
            </CardHeader>
            <CardContent>
              <div>
                <Label htmlFor="informacoes_adicionais">Informações Complementares</Label>
                <Textarea
                  id="informacoes_adicionais"
                  value={nfData.informacoes_adicionais}
                  onChange={(e) => setNfData(prev => ({ ...prev, informacoes_adicionais: e.target.value }))}
                  rows={3}
                  placeholder="Informações adicionais da NF-e..."
                />
              </div>
            </CardContent>
          </Card>

          {/* Botão de Emissão */}
          <div className="flex justify-end">
            <Button
              onClick={handleEmitirNF}
              disabled={loading || !nfData.destinatario_cpf_cnpj || !nfData.destinatario_nome}
              className="flex items-center gap-2"
            >
              {loading ? (
                <>Processando...</>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4" />
                  Emitir NF-e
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
