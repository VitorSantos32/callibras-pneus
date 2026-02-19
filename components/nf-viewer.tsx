"use client"

import { useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Download, Printer, X, Loader2 } from "lucide-react"
import html2pdf from 'html2pdf.js'

interface NFData {
  tipo: 'nfse' | 'nfe'
  numero: string
  serie: string
  data_emissao: string
  data_saida?: string
  hora_saida?: string
  emitente: {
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
    ie: string
    telefone: string
    email: string
  }
  destinatario: {
    tipo: 'cpf' | 'cnpj'
    cpf_cnpj: string
    nome: string
    endereco?: string
    numero?: string
    bairro?: string
    cidade?: string
    uf?: string
    cep?: string
    ie?: string
  }
  itens: Array<{
    numero_item: number
    codigo: string
    descricao: string
    ncm?: string
    cfop?: string
    unidade: string
    quantidade: number
    valor_unitario: number
    valor_total: number
  }>
  totais: {
    valor_servicos?: number
    valor_produtos?: number
    valor_deducoes?: number
    base_calculo?: number
    aliquota_iss?: number
    valor_iss?: number
    valor_frete?: number
    valor_seguro?: number
    valor_desconto?: number
    valor_total: number
  }
  discriminacao?: string
  informacoes_adicionais?: string
}

interface NFViewerProps {
  nfData: NFData
  onClose: () => void
}

export function NFViewer({ nfData, onClose }: NFViewerProps) {
  const printRef = useRef<HTMLDivElement>(null)
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false)

  const handlePrint = () => {
    // Gerar DANFE completo com estilos inline para impressão
    const danfeStyles = `
      /* DANFE - Documento Auxiliar da Nota Fiscal Eletrônica */
      /* Layout oficial conforme padrões da SEFAZ */
      .danfe-container {
        width: 210mm;
        min-height: 297mm;
        margin: 0 auto;
        background: white !important;
        font-family: 'Courier New', 'Courier', monospace;
        font-size: 12px !important;
        line-height: 1.4;
        color: #000 !important;
        border: 3px solid #000 !important;
        padding: 8px;
      }

      /* Aumentar visibilidade geral */
      .danfe-container * {
        color: #000 !important;
        background: white !important;
      }

      .danfe-container strong {
        font-weight: bold !important;
        color: #000 !important;
      }
      .danfe-header {
        background: #ffff99;
        border-bottom: 2px solid #000;
        padding: 5px;
      }
      .danfe-header-top {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
      }
      .danfe-header-left { flex: 1; }
      .danfe-logo h1 {
        font-size: 16px;
        font-weight: bold;
        margin: 0 0 2px 0;
        text-align: center;
      }
      .danfe-logo p {
        font-size: 10px;
        margin: 2px 0;
        text-align: center;
      }
      .danfe-info { margin-top: 5px; }
      .danfe-info p { margin: 1px 0; font-size: 7px; }
      .danfe-header-right { text-align: center; min-width: 150px; }
      .danfe-tipo h2 {
        font-size: 12px;
        font-weight: bold;
        margin: 0 0 3px 0;
        border: 2px solid #000;
        padding: 3px;
        display: inline-block;
      }
      .danfe-tipo p { font-size: 9px; margin: 1px 0; font-weight: bold; }
      .danfe-controle {
        background: #ffff99;
        border-bottom: 2px solid #000;
        display: flex;
        padding: 5px;
      }
      .danfe-controle-left { flex: 1; padding-right: 10px; }
      .danfe-controle-left h3 { font-size: 9px; font-weight: bold; margin: 0 0 3px 0; }
      .danfe-chave {
        display: flex;
        gap: 2px;
        margin-bottom: 5px;
      }
      .danfe-chave span {
        display: inline-block;
        border: 1px solid #000;
        padding: 2px;
        font-size: 8px;
        background: white;
        min-width: 8px;
        text-align: center;
      }
      .danfe-protocolo p { margin: 2px 0; font-size: 7px; }
      .danfe-controle-right { min-width: 120px; }
      .danfe-controle-right p { margin: 2px 0; font-size: 7px; }
      .danfe-natureza p { font-weight: bold; margin-bottom: 5px; }
      .danfe-entrada-saida { text-align: center; }
      .danfe-data { margin-bottom: 3px; }
      .danfe-data p { margin: 1px 0; font-size: 6px; }
      .danfe-section { border-bottom: 1px solid #000; }
      .danfe-section:last-child { border-bottom: none; }
      .danfe-section-header {
        background: #cccccc;
        padding: 2px 5px;
        border-bottom: 1px solid #000;
      }
      .danfe-section-header h3 { font-size: 8px; font-weight: bold; margin: 0; }
      .danfe-section-content { padding: 3px 5px; }
      .danfe-destinatario-grid { display: table; width: 100%; }
      .danfe-destinatario-row { display: table-row; }
      .danfe-destinatario-row:last-child { border-bottom: none; }
      .danfe-destinatario-label {
        display: table-cell;
        font-weight: bold;
        width: 100px;
        padding: 1px 3px;
        font-size: 6px;
        border-right: 1px solid #000;
        border-bottom: 1px solid #000;
        background: #f0f0f0;
      }
      .danfe-destinatario-value {
        display: table-cell;
        padding: 1px 3px;
        font-size: 7px;
        border-bottom: 1px solid #000;
      }
      .danfe-faturas-table, .danfe-produtos-table {
        width: 100%;
        border-collapse: collapse;
        margin-top: 3px;
      }
      .danfe-faturas-table th, .danfe-faturas-table td,
      .danfe-produtos-table th, .danfe-produtos-table td {
        border: 1px solid #000;
        padding: 2px;
        text-align: left;
        font-size: 6px;
      }
      .danfe-faturas-table th, .danfe-produtos-table th {
        background: #cccccc;
        font-weight: bold;
        text-align: center;
      }
      .danfe-imposto-grid { display: table; width: 100%; }
      .danfe-imposto-row { display: table-row; }
      .danfe-imposto-row:last-child { border-bottom: none; }
      .danfe-imposto-label {
        display: table-cell;
        font-weight: bold;
        width: 120px;
        padding: 1px 3px;
        font-size: 6px;
        border-right: 1px solid #000;
        border-bottom: 1px solid #000;
        background: #f0f0f0;
      }
      .danfe-imposto-value {
        display: table-cell;
        padding: 1px 3px;
        font-size: 7px;
        border-bottom: 1px solid #000;
        text-align: right;
      }
      .danfe-total-final { font-weight: bold; font-size: 9px; }
      .danfe-transportador-grid { display: table; width: 100%; }
      .danfe-transportador-row { display: table-row; }
      .danfe-transportador-row:last-child { border-bottom: none; }
      .danfe-transportador-label {
        display: table-cell;
        font-weight: bold;
        width: 100px;
        padding: 1px 3px;
        font-size: 6px;
        border-right: 1px solid #000;
        border-bottom: 1px solid #000;
        background: #f0f0f0;
      }
      .danfe-transportador-value {
        display: table-cell;
        padding: 1px 3px;
        font-size: 7px;
        border-bottom: 1px solid #000;
      }
      .danfe-info-adicionais {
        border: 1px solid #000;
        padding: 3px;
        min-height: 30px;
        font-size: 7px;
        line-height: 1.3;
      }
      .danfe-rodape {
        border-top: 2px solid #000;
        padding: 10px 5px;
        margin-top: 10px;
      }
      .danfe-rodape-content { text-align: center; }
      .danfe-rodape-content p { margin: 5px 0; font-size: 8px; line-height: 1.3; }
      .danfe-rodape-signature { margin-top: 15px; text-align: center; }
      .danfe-rodape-line {
        border-top: 1px solid #000;
        width: 200px;
        margin: 0 auto 5px auto;
      }
      .danfe-rodape-signature p { margin: 2px 0; font-size: 7px; }
      @media print {
        .danfe-container { width: 210mm; height: auto; margin: 0; border: none; }
        body { margin: 0; padding: 0; }
      }
    `

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>DANFE - NF ${nfData.numero}</title>
        <style>${danfeStyles}</style>
      </head>
      <body>
        <div class="danfe-container">
          <!-- Cabeçalho com fundo oficial -->
          <div class="danfe-header">
            <div class="danfe-header-top">
              <div class="danfe-header-left">
                <div class="danfe-logo">
                  <h1>CALIBRA PNEUS</h1>
                  <p>CALIBRA COMERCIAL DE PNEUS LTDA</p>
                </div>
                <div class="danfe-info">
                  <p><strong>CNPJ:</strong> ${formatarCPF_CNPJ(nfData.emitente.cnpj)}</p>
                  <p><strong>Endereço:</strong> ${nfData.emitente.endereco}, ${nfData.emitente.numero}</p>
                  <p><strong>Bairro:</strong> ${nfData.emitente.bairro}</p>
                  <p><strong>Município:</strong> ${nfData.emitente.cidade}-${nfData.emitente.uf}</p>
                  <p><strong>CEP:</strong> ${formatarCEP(nfData.emitente.cep)}</p>
                  <p><strong>Telefone:</strong> ${nfData.emitente.telefone}</p>
                </div>
              </div>
              <div class="danfe-header-right">
                <div class="danfe-tipo">
                  <h2>${nfData.tipo === 'nfse' ? 'NOTA FISCAL DE SERVIÇOS ELETRÔNICA' : 'NOTA FISCAL ELETRÔNICA'}</h2>
                  <p>Nº ${nfData.numero.padStart(9, '0')}</p>
                  <p>SÉRIE ${nfData.serie}</p>
                  <p>FOLHA 1/1</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Área de Controle -->
          <div class="danfe-controle">
            <div class="danfe-controle-left">
              <h3>CHAVE DE ACESSO</h3>
              <div class="danfe-chave">
                ${gerarChaveAcesso(nfData).match(/.{1,4}/g)?.map((group, index) => `<span>${group}</span>`).join('')}
              </div>
              <div class="danfe-protocolo">
                <p><strong>PROTOCOLO DE AUTORIZAÇÃO DE USO</strong></p>
                <p>${gerarProtocolo(nfData)}</p>
              </div>
            </div>
            <div class="danfe-controle-right">
              <div class="danfe-natureza">
                <p><strong>NATUREZA DA OPERAÇÃO</strong></p>
                <p>VENDAS DE MERCADORIAS</p>
              </div>
              <div class="danfe-entrada-saida">
                <p><strong>SAÍDA</strong></p>
                <div class="danfe-data">
                  <p><strong>Data de Emissão</strong></p>
                  <p>${formatarData(nfData.data_emissao)}</p>
                </div>
                <div class="danfe-data">
                  <p><strong>Data de Saída</strong></p>
                  <p>${nfData.data_saida || formatarData(nfData.data_emissao)}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Destinatário -->
          <div class="danfe-section">
            <div class="danfe-section-header">
              <h3>${nfData.tipo === 'nfse' ? 'DESTINATÁRIO/SERVIÇOS' : 'DESTINATÁRIO/REMETENTE'}</h3>
            </div>
            <div class="danfe-section-content">
              <div class="danfe-destinatario-grid">
                <div class="danfe-destinatario-row">
                  <div class="danfe-destinatario-label">NOME/RAZÃO SOCIAL</div>
                  <div class="danfe-destinatario-value">${nfData.destinatario.nome}</div>
                </div>
                <div class="danfe-destinatario-row">
                  <div class="danfe-destinatario-label">CNPJ/CPF</div>
                  <div class="danfe-destinatario-value">${formatarCPF_CNPJ(nfData.destinatario.cpf_cnpj)}</div>
                  <div class="danfe-destinatario-label">DATA DE EMISSÃO</div>
                  <div class="danfe-destinatario-value">${formatarData(nfData.data_emissao)}</div>
                </div>
                <div class="danfe-destinatario-row">
                  <div class="danfe-destinatario-label">ENDEREÇO</div>
                  <div class="danfe-destinatario-value">${nfData.destinatario.endereco ? `${nfData.destinatario.endereco}, ${nfData.destinatario.numero}` : ''}</div>
                  <div class="danfe-destinatario-label">BAIRRO/DISTRITO</div>
                  <div class="danfe-destinatario-value">${nfData.destinatario.bairro || ''}</div>
                </div>
                <div class="danfe-destinatario-row">
                  <div class="danfe-destinatario-label">MUNICÍPIO</div>
                  <div class="danfe-destinatario-value">${nfData.destinatario.cidade || ''}</div>
                  <div class="danfe-destinatario-label">UF</div>
                  <div class="danfe-destinatario-value">${nfData.destinatario.uf || ''}</div>
                  <div class="danfe-destinatario-label">CEP</div>
                  <div class="danfe-destinatario-value">${nfData.destinatario.cep ? formatarCEP(nfData.destinatario.cep) : ''}</div>
                  <div class="danfe-destinatario-label">PAÍS</div>
                  <div class="danfe-destinatario-value">BRASIL</div>
                </div>
                <div class="danfe-destinatario-row">
                  <div class="danfe-destinatario-label">INSCRIÇÃO ESTADUAL</div>
                  <div class="danfe-destinatario-value">${nfData.destinatario.ie || 'ISENTO'}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Faturas -->
          <div class="danfe-section">
            <div class="danfe-section-header">
              <h3>FATURAS</h3>
            </div>
            <div class="danfe-section-content">
              <table class="danfe-faturas-table">
                <thead>
                  <tr>
                    <th>NÚMERO</th>
                    <th>VENCIMENTO</th>
                    <th>VALOR</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>001</td>
                    <td>${formatarData(nfData.data_emissao)}</td>
                    <td class="text-right">${formatarValor(nfData.totais.valor_total)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Cálculo do Imposto -->
          <div class="danfe-section">
            <div class="danfe-section-header">
              <h3>CÁLCULO DO IMPOSTO</h3>
            </div>
            <div class="danfe-section-content">
              <div class="danfe-imposto-grid">
                <div class="danfe-imposto-row">
                  <div class="danfe-imposto-label">BASE DE CÁLCULO DO ICMS</div>
                  <div class="danfe-imposto-value">${formatarValor(nfData.totais.base_calculo || 0)}</div>
                  <div class="danfe-imposto-label">VALOR DO ICMS</div>
                  <div class="danfe-imposto-value">${formatarValor(0)}</div>
                </div>
                <div class="danfe-imposto-row">
                  <div class="danfe-imposto-label">BASE DE CÁLCULO DO ICMS ST</div>
                  <div class="danfe-imposto-value">${formatarValor(0)}</div>
                  <div class="danfe-imposto-label">VALOR DO ICMS ST</div>
                  <div class="danfe-imposto-value">${formatarValor(0)}</div>
                </div>
                <div class="danfe-imposto-row">
                  <div class="danfe-imposto-label">VALOR DO FCP</div>
                  <div class="danfe-imposto-value">${formatarValor(0)}</div>
                  <div class="danfe-imposto-label">VALOR TOTAL DOS PRODUTOS</div>
                  <div class="danfe-imposto-value">${formatarValor(nfData.totais.valor_produtos || nfData.totais.valor_total)}</div>
                </div>
                <div class="danfe-imposto-row">
                  <div class="danfe-imposto-label">VALOR DO FRETE</div>
                  <div class="danfe-imposto-value">${formatarValor(nfData.totais.valor_frete || 0)}</div>
                  <div class="danfe-imposto-label">VALOR DO SEGURO</div>
                  <div class="danfe-imposto-value">${formatarValor(nfData.totais.valor_seguro || 0)}</div>
                </div>
                <div class="danfe-imposto-row">
                  <div class="danfe-imposto-label">DESCONTO</div>
                  <div class="danfe-imposto-value">${formatarValor(nfData.totais.valor_desconto || 0)}</div>
                  <div class="danfe-imposto-label">OUTRAS DESPESAS ACESSÓRIAS</div>
                  <div class="danfe-imposto-value">${formatarValor(0)}</div>
                </div>
                <div class="danfe-imposto-row">
                  <div class="danfe-imposto-label">VALOR DO IPI</div>
                  <div class="danfe-imposto-value">${formatarValor(0)}</div>
                  <div class="danfe-imposto-label">VALOR TOTAL DA NOTA</div>
                  <div class="danfe-imposto-value danfe-total-final">${formatarValor(nfData.totais.valor_total)}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Transportador -->
          <div class="danfe-section">
            <div class="danfe-section-header">
              <h3>TRANSPORTADOR/VOLUMES TRANSPORTADOS</h3>
            </div>
            <div class="danfe-section-content">
              <div class="danfe-transportador-grid">
                <div class="danfe-transportador-row">
                  <div class="danfe-transportador-label">RAZÃO SOCIAL</div>
                  <div class="danfe-transportador-value"></div>
                  <div class="danfe-transportador-label">FRETE POR CONTA</div>
                  <div class="danfe-transportador-value">0-EMITENTE</div>
                </div>
                <div class="danfe-transportador-row">
                  <div class="danfe-transportador-label">CNPJ/CPF</div>
                  <div class="danfe-transportador-value"></div>
                  <div class="danfe-transportador-label">CÓDIGO ANTT</div>
                  <div class="danfe-transportador-value"></div>
                  <div class="danfe-transportador-label">PLACA DO VEÍCULO</div>
                  <div class="danfe-transportador-value"></div>
                </div>
                <div class="danfe-transportador-row">
                  <div class="danfe-transportador-label">ENDEREÇO</div>
                  <div class="danfe-transportador-value"></div>
                  <div class="danfe-transportador-label">UF</div>
                  <div class="danfe-transportador-value"></div>
                  <div class="danfe-transportador-label">INSCRIÇÃO ESTADUAL</div>
                  <div class="danfe-transportador-value"></div>
                </div>
                <div class="danfe-transportador-row">
                  <div class="danfe-transportador-label">QUANTIDADE</div>
                  <div class="danfe-transportador-value">0</div>
                  <div class="danfe-transportador-label">ESPÉCIE</div>
                  <div class="danfe-transportador-value"></div>
                  <div class="danfe-transportador-label">MARCA</div>
                  <div class="danfe-transportador-value"></div>
                  <div class="danfe-transportador-label">NUMERAÇÃO</div>
                  <div class="danfe-transportador-value"></div>
                </div>
                <div class="danfe-transportador-row">
                  <div class="danfe-transportador-label">PESO BRUTO</div>
                  <div class="danfe-transportador-value">0,000 kg</div>
                  <div class="danfe-transportador-label">PESO LÍQUIDO</div>
                  <div class="danfe-transportador-value">0,000 kg</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Produtos/Serviços -->
          <div class="danfe-section">
            <div class="danfe-section-header">
              <h3>DADOS DOS PRODUTOS/SERVIÇOS</h3>
            </div>
            <div class="danfe-section-content">
              <table class="danfe-produtos-table">
                <thead>
                  <tr>
                    <th>CÓDIGO</th>
                    <th>DESCRIÇÃO</th>
                    <th>NCM</th>
                    <th>CFOP</th>
                    <th>UN</th>
                    <th>QTD</th>
                    <th>VLR UNIT</th>
                    <th>VLR TOTAL</th>
                    <th>BC ICMS</th>
                    <th>ICMS</th>
                    <th>IPI</th>
                    <th>ICMS ST</th>
                  </tr>
                </thead>
                <tbody>
                  ${nfData.itens.map((item) => `
                    <tr>
                      <td>${item.codigo}</td>
                      <td>${item.descricao}</td>
                      <td>${item.ncm || ''}</td>
                      <td>${item.cfop || '5102'}</td>
                      <td>${item.unidade}</td>
                      <td class="text-right">${item.quantidade.toFixed(2)}</td>
                      <td class="text-right">${formatarValor(item.valor_unitario)}</td>
                      <td class="text-right">${formatarValor(item.valor_total)}</td>
                      <td class="text-right">${formatarValor(0)}</td>
                      <td class="text-right">${formatarValor(0)}</td>
                      <td class="text-right">${formatarValor(0)}</td>
                      <td class="text-right">${formatarValor(0)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>

          ${nfData.informacoes_adicionais ? `
          <div class="danfe-section">
            <div class="danfe-section-header">
              <h3>INFORMAÇÕES ADICIONAIS</h3>
            </div>
            <div class="danfe-section-content">
              <div class="danfe-info-adicionais">${nfData.informacoes_adicionais}</div>
            </div>
          </div>
          ` : ''}

          <!-- Rodapé -->
          <div class="danfe-rodape">
            <div class="danfe-rodape-content">
              <p>RECEBEMOS DE CALIBRA COMERCIAL DE PNEUS LTDA OS PRODUTOS CONSTANTES DA NOTA FISCAL INDICADA AO LADO</p>
              <div class="danfe-rodape-signature">
                <div class="danfe-rodape-line"></div>
                <p>DATA DE RECEBIMENTO</p>
                <p>IDENTIFICAÇÃO E ASSINATURA DO RECEBEDOR</p>
              </div>
            </div>
          </div>
        </div>
      </body>
      </html>
    `

    // Criar uma nova janela para impressão
    const printWindow = window.open('', '_blank')
    if (!printWindow) return

    printWindow.document.write(htmlContent)
    printWindow.document.close()
    printWindow.focus()
    printWindow.print()
    printWindow.close()
  }

  const handleDownloadPDF = async () => {
    setIsGeneratingPDF(true)

    try {
      // Gerar DANFE completo com estilos inline para PDF
      const danfeStyles = `
        /* DANFE - Documento Auxiliar da Nota Fiscal Eletrônica */
        /* Layout oficial conforme padrões da SEFAZ */
        .danfe-container {
          width: 210mm;
          min-height: 297mm;
          margin: 0 auto;
          background: white;
          font-family: 'Courier New', monospace;
          font-size: 8px;
          line-height: 1.2;
          color: #000;
          border: 1px solid #000;
        }
        .danfe-header {
          background: #ffff99;
          border-bottom: 2px solid #000;
          padding: 5px;
        }
        .danfe-header-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }
        .danfe-header-left { flex: 1; }
        .danfe-logo h1 {
          font-size: 16px;
          font-weight: bold;
          margin: 0 0 2px 0;
          text-align: center;
        }
        .danfe-logo p {
          font-size: 10px;
          margin: 2px 0;
          text-align: center;
        }
        .danfe-info { margin-top: 5px; }
        .danfe-info p { margin: 1px 0; font-size: 7px; }
        .danfe-header-right { text-align: center; min-width: 150px; }
        .danfe-tipo h2 {
          font-size: 12px;
          font-weight: bold;
          margin: 0 0 3px 0;
          border: 2px solid #000;
          padding: 3px;
          display: inline-block;
        }
        .danfe-tipo p { font-size: 9px; margin: 1px 0; font-weight: bold; }
        .danfe-controle {
          background: #ffff99;
          border-bottom: 2px solid #000;
          display: flex;
          padding: 5px;
        }
        .danfe-controle-left { flex: 1; padding-right: 10px; }
        .danfe-controle-left h3 { font-size: 9px; font-weight: bold; margin: 0 0 3px 0; }
        .danfe-chave {
          display: flex;
          gap: 2px;
          margin-bottom: 5px;
        }
        .danfe-chave span {
          display: inline-block;
          border: 1px solid #000;
          padding: 2px;
          font-size: 8px;
          background: white;
          min-width: 8px;
          text-align: center;
        }
        .danfe-protocolo p { margin: 2px 0; font-size: 7px; }
        .danfe-controle-right { min-width: 120px; }
        .danfe-controle-right p { margin: 2px 0; font-size: 7px; }
        .danfe-natureza p { font-weight: bold; margin-bottom: 5px; }
        .danfe-entrada-saida { text-align: center; }
        .danfe-data { margin-bottom: 3px; }
        .danfe-data p { margin: 1px 0; font-size: 6px; }
        .danfe-section { border-bottom: 1px solid #000; }
        .danfe-section:last-child { border-bottom: none; }
        .danfe-section-header {
          background: #cccccc;
          padding: 2px 5px;
          border-bottom: 1px solid #000;
        }
        .danfe-section-header h3 { font-size: 8px; font-weight: bold; margin: 0; }
        .danfe-section-content { padding: 3px 5px; }
        .danfe-destinatario-grid { display: table; width: 100%; }
        .danfe-destinatario-row { display: table-row; }
        .danfe-destinatario-row:last-child { border-bottom: none; }
        .danfe-destinatario-label {
          display: table-cell;
          font-weight: bold;
          width: 100px;
          padding: 1px 3px;
          font-size: 6px;
          border-right: 1px solid #000;
          border-bottom: 1px solid #000;
          background: #f0f0f0;
        }
        .danfe-destinatario-value {
          display: table-cell;
          padding: 1px 3px;
          font-size: 7px;
          border-bottom: 1px solid #000;
        }
        .danfe-faturas-table, .danfe-produtos-table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 3px;
        }
        .danfe-faturas-table th, .danfe-faturas-table td,
        .danfe-produtos-table th, .danfe-produtos-table td {
          border: 1px solid #000;
          padding: 2px;
          text-align: left;
          font-size: 6px;
        }
        .danfe-faturas-table th, .danfe-produtos-table th {
          background: #cccccc;
          font-weight: bold;
          text-align: center;
        }
        .danfe-imposto-grid { display: table; width: 100%; }
        .danfe-imposto-row { display: table-row; }
        .danfe-imposto-row:last-child { border-bottom: none; }
        .danfe-imposto-label {
          display: table-cell;
          font-weight: bold;
          width: 120px;
          padding: 1px 3px;
          font-size: 6px;
          border-right: 1px solid #000;
          border-bottom: 1px solid #000;
          background: #f0f0f0;
        }
        .danfe-imposto-value {
          display: table-cell;
          padding: 1px 3px;
          font-size: 7px;
          border-bottom: 1px solid #000;
          text-align: right;
        }
        .danfe-total-final { font-weight: bold; font-size: 9px; }
        .danfe-transportador-grid { display: table; width: 100%; }
        .danfe-transportador-row { display: table-row; }
        .danfe-transportador-row:last-child { border-bottom: none; }
        .danfe-transportador-label {
          display: table-cell;
          font-weight: bold;
          width: 100px;
          padding: 1px 3px;
          font-size: 6px;
          border-right: 1px solid #000;
          border-bottom: 1px solid #000;
          background: #f0f0f0;
        }
        .danfe-transportador-value {
          display: table-cell;
          padding: 1px 3px;
          font-size: 7px;
          border-bottom: 1px solid #000;
        }
        .danfe-info-adicionais {
          border: 1px solid #000;
          padding: 3px;
          min-height: 30px;
          font-size: 7px;
          line-height: 1.3;
        }
        .danfe-rodape {
          border-top: 2px solid #000;
          padding: 10px 5px;
          margin-top: 10px;
        }
        .danfe-rodape-content { text-align: center; }
        .danfe-rodape-content p { margin: 5px 0; font-size: 8px; line-height: 1.3; }
        .danfe-rodape-signature { margin-top: 15px; text-align: center; }
        .danfe-rodape-line {
          border-top: 1px solid #000;
          width: 200px;
          margin: 0 auto 5px auto;
        }
        .danfe-rodape-signature p { margin: 2px 0; font-size: 7px; }
      `

      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <title>DANFE - NF ${nfData.numero}</title>
          <style>${danfeStyles}</style>
        </head>
        <body>
          <div class="danfe-container">
            <!-- Cabeçalho com fundo oficial -->
            <div class="danfe-header">
              <div class="danfe-header-top">
                <div class="danfe-header-left">
                  <div class="danfe-logo">
                    <h1>CALIBRA PNEUS</h1>
                    <p>CALIBRA COMERCIAL DE PNEUS LTDA</p>
                  </div>
                  <div class="danfe-info">
                    <p><strong>CNPJ:</strong> ${formatarCPF_CNPJ(nfData.emitente.cnpj)}</p>
                    <p><strong>Endereço:</strong> ${nfData.emitente.endereco}, ${nfData.emitente.numero}</p>
                    <p><strong>Bairro:</strong> ${nfData.emitente.bairro}</p>
                    <p><strong>Município:</strong> ${nfData.emitente.cidade}-${nfData.emitente.uf}</p>
                    <p><strong>CEP:</strong> ${formatarCEP(nfData.emitente.cep)}</p>
                    <p><strong>Telefone:</strong> ${nfData.emitente.telefone}</p>
                  </div>
                </div>
                <div class="danfe-header-right">
                  <div class="danfe-tipo">
                    <h2>${nfData.tipo === 'nfse' ? 'NOTA FISCAL DE SERVIÇOS ELETRÔNICA' : 'NOTA FISCAL ELETRÔNICA'}</h2>
                    <p>Nº ${nfData.numero.padStart(9, '0')}</p>
                    <p>SÉRIE ${nfData.serie}</p>
                    <p>FOLHA 1/1</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Área de Controle -->
            <div class="danfe-controle">
              <div class="danfe-controle-left">
                <h3>CHAVE DE ACESSO</h3>
                <div class="danfe-chave">
                  ${gerarChaveAcesso(nfData).match(/.{1,4}/g)?.map((group, index) => `<span>${group}</span>`).join('')}
                </div>
                <div class="danfe-protocolo">
                  <p><strong>PROTOCOLO DE AUTORIZAÇÃO DE USO</strong></p>
                  <p>${gerarProtocolo(nfData)}</p>
                </div>
              </div>
              <div class="danfe-controle-right">
                <div class="danfe-natureza">
                  <p><strong>NATUREZA DA OPERAÇÃO</strong></p>
                  <p>VENDAS DE MERCADORIAS</p>
                </div>
                <div class="danfe-entrada-saida">
                  <p><strong>SAÍDA</strong></p>
                  <div class="danfe-data">
                    <p><strong>Data de Emissão</strong></p>
                    <p>${formatarData(nfData.data_emissao)}</p>
                  </div>
                  <div class="danfe-data">
                    <p><strong>Data de Saída</strong></p>
                    <p>${nfData.data_saida || formatarData(nfData.data_emissao)}</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Destinatário -->
            <div class="danfe-section">
              <div class="danfe-section-header">
                <h3>${nfData.tipo === 'nfse' ? 'DESTINATÁRIO/SERVIÇOS' : 'DESTINATÁRIO/REMETENTE'}</h3>
              </div>
              <div class="danfe-section-content">
                <div class="danfe-destinatario-grid">
                  <div class="danfe-destinatario-row">
                    <div class="danfe-destinatario-label">NOME/RAZÃO SOCIAL</div>
                    <div class="danfe-destinatario-value">${nfData.destinatario.nome}</div>
                  </div>
                  <div class="danfe-destinatario-row">
                    <div class="danfe-destinatario-label">CNPJ/CPF</div>
                    <div class="danfe-destinatario-value">${formatarCPF_CNPJ(nfData.destinatario.cpf_cnpj)}</div>
                    <div class="danfe-destinatario-label">DATA DE EMISSÃO</div>
                    <div class="danfe-destinatario-value">${formatarData(nfData.data_emissao)}</div>
                  </div>
                  <div class="danfe-destinatario-row">
                    <div class="danfe-destinatario-label">ENDEREÇO</div>
                    <div class="danfe-destinatario-value">${nfData.destinatario.endereco ? `${nfData.destinatario.endereco}, ${nfData.destinatario.numero}` : ''}</div>
                    <div class="danfe-destinatario-label">BAIRRO/DISTRITO</div>
                    <div class="danfe-destinatario-value">${nfData.destinatario.bairro || ''}</div>
                  </div>
                  <div class="danfe-destinatario-row">
                    <div class="danfe-destinatario-label">MUNICÍPIO</div>
                    <div class="danfe-destinatario-value">${nfData.destinatario.cidade || ''}</div>
                    <div class="danfe-destinatario-label">UF</div>
                    <div class="danfe-destinatario-value">${nfData.destinatario.uf || ''}</div>
                    <div class="danfe-destinatario-label">CEP</div>
                    <div class="danfe-destinatario-value">${nfData.destinatario.cep ? formatarCEP(nfData.destinatario.cep) : ''}</div>
                    <div class="danfe-destinatario-label">PAÍS</div>
                    <div class="danfe-destinatario-value">BRASIL</div>
                  </div>
                  <div class="danfe-destinatario-row">
                    <div class="danfe-destinatario-label">INSCRIÇÃO ESTADUAL</div>
                    <div class="danfe-destinatario-value">${nfData.destinatario.ie || 'ISENTO'}</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Faturas -->
            <div class="danfe-section">
              <div class="danfe-section-header">
                <h3>FATURAS</h3>
              </div>
              <div class="danfe-section-content">
                <table class="danfe-faturas-table">
                  <thead>
                    <tr>
                      <th>NÚMERO</th>
                      <th>VENCIMENTO</th>
                      <th>VALOR</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>001</td>
                      <td>${formatarData(nfData.data_emissao)}</td>
                      <td class="text-right">${formatarValor(nfData.totais.valor_total)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Cálculo do Imposto -->
            <div class="danfe-section">
              <div class="danfe-section-header">
                <h3>CÁLCULO DO IMPOSTO</h3>
              </div>
              <div class="danfe-section-content">
                <div class="danfe-imposto-grid">
                  <div class="danfe-imposto-row">
                    <div class="danfe-imposto-label">BASE DE CÁLCULO DO ICMS</div>
                    <div class="danfe-imposto-value">${formatarValor(nfData.totais.base_calculo || 0)}</div>
                    <div class="danfe-imposto-label">VALOR DO ICMS</div>
                    <div class="danfe-imposto-value">${formatarValor(0)}</div>
                  </div>
                  <div class="danfe-imposto-row">
                    <div class="danfe-imposto-label">BASE DE CÁLCULO DO ICMS ST</div>
                    <div class="danfe-imposto-value">${formatarValor(0)}</div>
                    <div class="danfe-imposto-label">VALOR DO ICMS ST</div>
                    <div class="danfe-imposto-value">${formatarValor(0)}</div>
                  </div>
                  <div class="danfe-imposto-row">
                    <div class="danfe-imposto-label">VALOR DO FCP</div>
                    <div class="danfe-imposto-value">${formatarValor(0)}</div>
                    <div class="danfe-imposto-label">VALOR TOTAL DOS PRODUTOS</div>
                    <div class="danfe-imposto-value">${formatarValor(nfData.totais.valor_produtos || nfData.totais.valor_total)}</div>
                  </div>
                  <div class="danfe-imposto-row">
                    <div class="danfe-imposto-label">VALOR DO FRETE</div>
                    <div class="danfe-imposto-value">${formatarValor(nfData.totais.valor_frete || 0)}</div>
                    <div class="danfe-imposto-label">VALOR DO SEGURO</div>
                    <div class="danfe-imposto-value">${formatarValor(nfData.totais.valor_seguro || 0)}</div>
                  </div>
                  <div class="danfe-imposto-row">
                    <div class="danfe-imposto-label">DESCONTO</div>
                    <div class="danfe-imposto-value">${formatarValor(nfData.totais.valor_desconto || 0)}</div>
                    <div class="danfe-imposto-label">OUTRAS DESPESAS ACESSÓRIAS</div>
                    <div class="danfe-imposto-value">${formatarValor(0)}</div>
                  </div>
                  <div class="danfe-imposto-row">
                    <div class="danfe-imposto-label">VALOR DO IPI</div>
                    <div class="danfe-imposto-value">${formatarValor(0)}</div>
                    <div class="danfe-imposto-label">VALOR TOTAL DA NOTA</div>
                    <div class="danfe-imposto-value danfe-total-final">${formatarValor(nfData.totais.valor_total)}</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Transportador -->
            <div class="danfe-section">
              <div class="danfe-section-header">
                <h3>TRANSPORTADOR/VOLUMES TRANSPORTADOS</h3>
              </div>
              <div class="danfe-section-content">
                <div class="danfe-transportador-grid">
                  <div class="danfe-transportador-row">
                    <div class="danfe-transportador-label">RAZÃO SOCIAL</div>
                    <div class="danfe-transportador-value"></div>
                    <div class="danfe-transportador-label">FRETE POR CONTA</div>
                    <div class="danfe-transportador-value">0-EMITENTE</div>
                  </div>
                  <div class="danfe-transportador-row">
                    <div class="danfe-transportador-label">CNPJ/CPF</div>
                    <div class="danfe-transportador-value"></div>
                    <div class="danfe-transportador-label">CÓDIGO ANTT</div>
                    <div class="danfe-transportador-value"></div>
                    <div class="danfe-transportador-label">PLACA DO VEÍCULO</div>
                    <div class="danfe-transportador-value"></div>
                  </div>
                  <div class="danfe-transportador-row">
                    <div class="danfe-transportador-label">ENDEREÇO</div>
                    <div class="danfe-transportador-value"></div>
                    <div class="danfe-transportador-label">UF</div>
                    <div class="danfe-transportador-value"></div>
                    <div class="danfe-transportador-label">INSCRIÇÃO ESTADUAL</div>
                    <div class="danfe-transportador-value"></div>
                  </div>
                  <div class="danfe-transportador-row">
                    <div class="danfe-transportador-label">QUANTIDADE</div>
                    <div class="danfe-transportador-value">0</div>
                    <div class="danfe-transportador-label">ESPÉCIE</div>
                    <div class="danfe-transportador-value"></div>
                    <div class="danfe-transportador-label">MARCA</div>
                    <div class="danfe-transportador-value"></div>
                    <div class="danfe-transportador-label">NUMERAÇÃO</div>
                    <div class="danfe-transportador-value"></div>
                  </div>
                  <div class="danfe-transportador-row">
                    <div class="danfe-transportador-label">PESO BRUTO</div>
                    <div class="danfe-transportador-value">0,000 kg</div>
                    <div class="danfe-transportador-label">PESO LÍQUIDO</div>
                    <div class="danfe-transportador-value">0,000 kg</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Produtos/Serviços -->
            <div class="danfe-section">
              <div class="danfe-section-header">
                <h3>DADOS DOS PRODUTOS/SERVIÇOS</h3>
              </div>
              <div class="danfe-section-content">
                <table class="danfe-produtos-table">
                  <thead>
                    <tr>
                      <th>CÓDIGO</th>
                      <th>DESCRIÇÃO</th>
                      <th>NCM</th>
                      <th>CFOP</th>
                      <th>UN</th>
                      <th>QTD</th>
                      <th>VLR UNIT</th>
                      <th>VLR TOTAL</th>
                      <th>BC ICMS</th>
                      <th>ICMS</th>
                      <th>IPI</th>
                      <th>ICMS ST</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${nfData.itens.map((item) => `
                      <tr>
                        <td>${item.codigo}</td>
                        <td>${item.descricao}</td>
                        <td>${item.ncm || ''}</td>
                        <td>${item.cfop || '5102'}</td>
                        <td>${item.unidade}</td>
                        <td class="text-right">${item.quantidade.toFixed(2)}</td>
                        <td class="text-right">${formatarValor(item.valor_unitario)}</td>
                        <td class="text-right">${formatarValor(item.valor_total)}</td>
                        <td class="text-right">${formatarValor(0)}</td>
                        <td class="text-right">${formatarValor(0)}</td>
                        <td class="text-right">${formatarValor(0)}</td>
                        <td class="text-right">${formatarValor(0)}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>

            ${nfData.informacoes_adicionais ? `
            <div class="danfe-section">
              <div class="danfe-section-header">
                <h3>INFORMAÇÕES ADICIONAIS</h3>
              </div>
              <div class="danfe-section-content">
                <div class="danfe-info-adicionais">${nfData.informacoes_adicionais}</div>
              </div>
            </div>
            ` : ''}

            <!-- Rodapé -->
            <div class="danfe-rodape">
              <div class="danfe-rodape-content">
                <p>RECEBEMOS DE CALIBRA COMERCIAL DE PNEUS LTDA OS PRODUTOS CONSTANTES DA NOTA FISCAL INDICADA AO LADO</p>
                <div class="danfe-rodape-signature">
                  <div class="danfe-rodape-line"></div>
                  <p>DATA DE RECEBIMENTO</p>
                  <p>IDENTIFICAÇÃO E ASSINATURA DO RECEBEDOR</p>
                </div>
              </div>
            </div>
          </div>
        </body>
        </html>
      `

      // Criar um elemento temporário para o PDF
      const tempDiv = document.createElement('div')
      tempDiv.innerHTML = htmlContent
      document.body.appendChild(tempDiv)

      // Configurações para o PDF com melhor qualidade
      const opt = {
        margin: 0.2,
        filename: `DANFE-NF-${nfData.numero}.pdf`,
        html2canvas: {
          scale: 2,
          useCORS: true,
          allowTaint: false,
          backgroundColor: '#ffffff',
          width: 794,
          height: 1123,
          letterRendering: true,
          logging: false
        },
        jsPDF: {
          unit: 'in' as const,
          format: 'a4' as const,
          orientation: 'portrait' as const,
          compress: true,
          precision: 16
        }
      }

      await html2pdf().set(opt).from(tempDiv).save()

      // Remover elemento temporário
      document.body.removeChild(tempDiv)

    } catch (error) {
      console.error('Erro ao gerar PDF:', error)
      alert('Erro ao gerar PDF. Tente usar a impressão direta.')
    } finally {
      setIsGeneratingPDF(false)
    }
  }

  const formatarValor = (valor: number) => {
    return valor.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2
    })
  }

  const formatarCPF_CNPJ = (valor: string) => {
    const cleaned = valor.replace(/\D/g, '')
    if (cleaned.length === 11) {
      return cleaned.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')
    } else if (cleaned.length === 14) {
      return cleaned.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5')
    }
    return valor
  }

  const formatarCEP = (cep: string) => {
    return cep.replace(/(\d{5})(\d{3})/, '$1-$2')
  }

  const formatarData = (data: string) => {
    return new Date(data).toLocaleDateString('pt-BR')
  }

  const gerarChaveAcesso = (nfData: NFData) => {
    // Simulação de chave de acesso NFe (44 dígitos)
    const uf = '35' // SP
    const data = new Date(nfData.data_emissao).toISOString().slice(2, 10).replace(/-/g, '')
    const cnpj = nfData.emitente.cnpj.replace(/\D/g, '').padStart(14, '0')
    const modelo = nfData.tipo === 'nfse' ? '65' : '55'
    const serie = nfData.serie.padStart(3, '0')
    const numero = nfData.numero.padStart(9, '0')
    const tipo = '1' // Saída
    const codigo = '12345678' // Código numérico

    return uf + data + cnpj + modelo + serie + numero + tipo + codigo
  }

  const gerarProtocolo = (nfData: NFData) => {
    // Simulação de protocolo de autorização
    const numero = Math.floor(Math.random() * 999999999).toString().padStart(15, '0')
    const data = new Date().toISOString().slice(0, 10).replace(/-/g, '')
    return numero + data
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-[#0F0F12] rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b bg-gray-50 dark:bg-gray-800">
          <h2 className="text-lg font-bold">
            {nfData.tipo === 'nfse' ? 'Nota Fiscal de Serviços Eletrônica' : 'Nota Fiscal Eletrônica'} - {nfData.numero}
          </h2>
          <div className="flex gap-2">
            <Button
              onClick={handleDownloadPDF}
              variant="outline"
              size="sm"
              disabled={isGeneratingPDF}
            >
              {isGeneratingPDF ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Download className="h-4 w-4 mr-2" />
              )}
              {isGeneratingPDF ? 'Gerando...' : 'Baixar PDF'}
            </Button>
            <Button onClick={handlePrint} variant="outline" size="sm">
              <Printer className="h-4 w-4 mr-2" />
              Imprimir
            </Button>
            <Button onClick={onClose} variant="outline" size="sm">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* DANFE - Documento Auxiliar da Nota Fiscal Eletrônica - Layout Oficial */}
        <div ref={printRef} className="danfe-container">
          {/* Cabeçalho com fundo oficial */}
          <div className="danfe-header">
            <div className="danfe-header-top">
              <div className="danfe-header-left">
                <div className="danfe-logo">
                  <h1>CALIBRA PNEUS</h1>
                  <p>CALIBRA COMERCIAL DE PNEUS LTDA</p>
                </div>
                <div className="danfe-info">
                  <p><strong>CNPJ:</strong> {formatarCPF_CNPJ(nfData.emitente.cnpj)}</p>
                  <p><strong>Endereço:</strong> {nfData.emitente.endereco}, {nfData.emitente.numero}</p>
                  <p><strong>Bairro:</strong> {nfData.emitente.bairro}</p>
                  <p><strong>Município:</strong> {nfData.emitente.cidade}-{nfData.emitente.uf}</p>
                  <p><strong>CEP:</strong> {formatarCEP(nfData.emitente.cep)}</p>
                  <p><strong>Telefone:</strong> {nfData.emitente.telefone}</p>
                </div>
              </div>
              <div className="danfe-header-right">
                <div className="danfe-tipo">
                  <h2>{nfData.tipo === 'nfse' ? 'NOTA FISCAL DE SERVIÇOS ELETRÔNICA' : 'NOTA FISCAL ELETRÔNICA'}</h2>
                  <p>Nº {nfData.numero.padStart(9, '0')}</p>
                  <p>SÉRIE {nfData.serie}</p>
                  <p>FOLHA 1/1</p>
                </div>
              </div>
            </div>
          </div>

          {/* Área de Controle - Fundo Amarelo */}
          <div className="danfe-controle">
            <div className="danfe-controle-left">
              <h3>CHAVE DE ACESSO</h3>
              <div className="danfe-chave">
                {gerarChaveAcesso(nfData).match(/.{1,4}/g)?.map((group, index) => (
                  <span key={index}>{group}</span>
                ))}
              </div>
              <div className="danfe-protocolo">
                <p><strong>PROTOCOLO DE AUTORIZAÇÃO DE USO</strong></p>
                <p>{gerarProtocolo(nfData)}</p>
              </div>
            </div>
            <div className="danfe-controle-right">
              <div className="danfe-natureza">
                <p><strong>NATUREZA DA OPERAÇÃO</strong></p>
                <p>VENDAS DE MERCADORIAS</p>
              </div>
              <div className="danfe-entrada-saida">
                <p><strong>SAÍDA</strong></p>
                <div className="danfe-data">
                  <p><strong>Data de Emissão</strong></p>
                  <p>{formatarData(nfData.data_emissao)}</p>
                </div>
                <div className="danfe-data">
                  <p><strong>Data de Saída</strong></p>
                  <p>{nfData.data_saida || formatarData(nfData.data_emissao)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Destinatário/Remetente */}
          <div className="danfe-section">
            <div className="danfe-section-header">
              <h3>{nfData.tipo === 'nfse' ? 'DESTINATÁRIO/SERVIÇOS' : 'DESTINATÁRIO/REMETENTE'}</h3>
            </div>
            <div className="danfe-section-content">
              <div className="danfe-destinatario-grid">
                <div className="danfe-destinatario-row">
                  <div className="danfe-destinatario-label">NOME/RAZÃO SOCIAL</div>
                  <div className="danfe-destinatario-value">{nfData.destinatario.nome}</div>
                </div>
                <div className="danfe-destinatario-row">
                  <div className="danfe-destinatario-label">CNPJ/CPF</div>
                  <div className="danfe-destinatario-value">{formatarCPF_CNPJ(nfData.destinatario.cpf_cnpj)}</div>
                  <div className="danfe-destinatario-label">DATA DE EMISSÃO</div>
                  <div className="danfe-destinatario-value">{formatarData(nfData.data_emissao)}</div>
                </div>
                <div className="danfe-destinatario-row">
                  <div className="danfe-destinatario-label">ENDEREÇO</div>
                  <div className="danfe-destinatario-value">
                    {nfData.destinatario.endereco ? `${nfData.destinatario.endereco}, ${nfData.destinatario.numero}` : ''}
                  </div>
                  <div className="danfe-destinatario-label">BAIRRO/DISTRITO</div>
                  <div className="danfe-destinatario-value">{nfData.destinatario.bairro || ''}</div>
                </div>
                <div className="danfe-destinatario-row">
                  <div className="danfe-destinatario-label">MUNICÍPIO</div>
                  <div className="danfe-destinatario-value">{nfData.destinatario.cidade || ''}</div>
                  <div className="danfe-destinatario-label">UF</div>
                  <div className="danfe-destinatario-value">{nfData.destinatario.uf || ''}</div>
                  <div className="danfe-destinatario-label">CEP</div>
                  <div className="danfe-destinatario-value">{nfData.destinatario.cep ? formatarCEP(nfData.destinatario.cep) : ''}</div>
                  <div className="danfe-destinatario-label">PAÍS</div>
                  <div className="danfe-destinatario-value">BRASIL</div>
                </div>
                <div className="danfe-destinatario-row">
                  <div className="danfe-destinatario-label">INSCRIÇÃO ESTADUAL</div>
                  <div className="danfe-destinatario-value">{nfData.destinatario.ie || 'ISENTO'}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Faturas */}
          <div className="danfe-section">
            <div className="danfe-section-header">
              <h3>FATURAS</h3>
            </div>
            <div className="danfe-section-content">
              <table className="danfe-faturas-table">
                <thead>
                  <tr>
                    <th>NÚMERO</th>
                    <th>VENCIMENTO</th>
                    <th>VALOR</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>001</td>
                    <td>{formatarData(nfData.data_emissao)}</td>
                    <td className="text-right">{formatarValor(nfData.totais.valor_total)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Cálculo do Imposto */}
          <div className="danfe-section">
            <div className="danfe-section-header">
              <h3>CÁLCULO DO IMPOSTO</h3>
            </div>
            <div className="danfe-section-content">
              <div className="danfe-imposto-grid">
                <div className="danfe-imposto-row">
                  <div className="danfe-imposto-label">BASE DE CÁLCULO DO ICMS</div>
                  <div className="danfe-imposto-value">{formatarValor(nfData.totais.base_calculo || 0)}</div>
                  <div className="danfe-imposto-label">VALOR DO ICMS</div>
                  <div className="danfe-imposto-value">{formatarValor(0)}</div>
                </div>
                <div className="danfe-imposto-row">
                  <div className="danfe-imposto-label">BASE DE CÁLCULO DO ICMS ST</div>
                  <div className="danfe-imposto-value">{formatarValor(0)}</div>
                  <div className="danfe-imposto-label">VALOR DO ICMS ST</div>
                  <div className="danfe-imposto-value">{formatarValor(0)}</div>
                </div>
                <div className="danfe-imposto-row">
                  <div className="danfe-imposto-label">VALOR DO FCP</div>
                  <div className="danfe-imposto-value">{formatarValor(0)}</div>
                  <div className="danfe-imposto-label">VALOR TOTAL DOS PRODUTOS</div>
                  <div className="danfe-imposto-value">{formatarValor(nfData.totais.valor_produtos || nfData.totais.valor_total)}</div>
                </div>
                <div className="danfe-imposto-row">
                  <div className="danfe-imposto-label">VALOR DO FRETE</div>
                  <div className="danfe-imposto-value">{formatarValor(nfData.totais.valor_frete || 0)}</div>
                  <div className="danfe-imposto-label">VALOR DO SEGURO</div>
                  <div className="danfe-imposto-value">{formatarValor(nfData.totais.valor_seguro || 0)}</div>
                </div>
                <div className="danfe-imposto-row">
                  <div className="danfe-imposto-label">DESCONTO</div>
                  <div className="danfe-imposto-value">{formatarValor(nfData.totais.valor_desconto || 0)}</div>
                  <div className="danfe-imposto-label">OUTRAS DESPESAS ACESSÓRIAS</div>
                  <div className="danfe-imposto-value">{formatarValor(0)}</div>
                </div>
                <div className="danfe-imposto-row">
                  <div className="danfe-imposto-label">VALOR DO IPI</div>
                  <div className="danfe-imposto-value">{formatarValor(0)}</div>
                  <div className="danfe-imposto-label">VALOR TOTAL DA NOTA</div>
                  <div className="danfe-imposto-value danfe-total-final">{formatarValor(nfData.totais.valor_total)}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Transportador */}
          <div className="danfe-section">
            <div className="danfe-section-header">
              <h3>TRANSPORTADOR/VOLUMES TRANSPORTADOS</h3>
            </div>
            <div className="danfe-section-content">
              <div className="danfe-transportador-grid">
                <div className="danfe-transportador-row">
                  <div className="danfe-transportador-label">RAZÃO SOCIAL</div>
                  <div className="danfe-transportador-value"></div>
                  <div className="danfe-transportador-label">FRETE POR CONTA</div>
                  <div className="danfe-transportador-value">0-EMITENTE</div>
                </div>
                <div className="danfe-transportador-row">
                  <div className="danfe-transportador-label">CNPJ/CPF</div>
                  <div className="danfe-transportador-value"></div>
                  <div className="danfe-transportador-label">CÓDIGO ANTT</div>
                  <div className="danfe-transportador-value"></div>
                  <div className="danfe-transportador-label">PLACA DO VEÍCULO</div>
                  <div className="danfe-transportador-value"></div>
                </div>
                <div className="danfe-transportador-row">
                  <div className="danfe-transportador-label">ENDEREÇO</div>
                  <div className="danfe-transportador-value"></div>
                  <div className="danfe-transportador-label">UF</div>
                  <div className="danfe-transportador-value"></div>
                  <div className="danfe-transportador-label">INSCRIÇÃO ESTADUAL</div>
                  <div className="danfe-transportador-value"></div>
                </div>
                <div className="danfe-transportador-row">
                  <div className="danfe-transportador-label">QUANTIDADE</div>
                  <div className="danfe-transportador-value">0</div>
                  <div className="danfe-transportador-label">ESPÉCIE</div>
                  <div className="danfe-transportador-value"></div>
                  <div className="danfe-transportador-label">MARCA</div>
                  <div className="danfe-transportador-value"></div>
                  <div className="danfe-transportador-label">NUMERAÇÃO</div>
                  <div className="danfe-transportador-value"></div>
                </div>
                <div className="danfe-transportador-row">
                  <div className="danfe-transportador-label">PESO BRUTO</div>
                  <div className="danfe-transportador-value">0,000 kg</div>
                  <div className="danfe-transportador-label">PESO LÍQUIDO</div>
                  <div className="danfe-transportador-value">0,000 kg</div>
                </div>
              </div>
            </div>
          </div>

          {/* Produtos/Serviços */}
          <div className="danfe-section">
            <div className="danfe-section-header">
              <h3>DADOS DOS PRODUTOS/SERVIÇOS</h3>
            </div>
            <div className="danfe-section-content">
              <table className="danfe-produtos-table">
                <thead>
                  <tr>
                    <th>CÓDIGO</th>
                    <th>DESCRIÇÃO</th>
                    <th>NCM</th>
                    <th>CFOP</th>
                    <th>UN</th>
                    <th>QTD</th>
                    <th>VLR UNIT</th>
                    <th>VLR TOTAL</th>
                    <th>BC ICMS</th>
                    <th>ICMS</th>
                    <th>IPI</th>
                    <th>ICMS ST</th>
                  </tr>
                </thead>
                <tbody>
                  {nfData.itens.map((item) => (
                    <tr key={item.numero_item}>
                      <td>{item.codigo}</td>
                      <td>{item.descricao}</td>
                      <td>{item.ncm || ''}</td>
                      <td>{item.cfop || '5102'}</td>
                      <td>{item.unidade}</td>
                      <td className="text-right">{item.quantidade.toFixed(2)}</td>
                      <td className="text-right">{formatarValor(item.valor_unitario)}</td>
                      <td className="text-right">{formatarValor(item.valor_total)}</td>
                      <td className="text-right">{formatarValor(0)}</td>
                      <td className="text-right">{formatarValor(0)}</td>
                      <td className="text-right">{formatarValor(0)}</td>
                      <td className="text-right">{formatarValor(0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Informações Adicionais */}
          {nfData.informacoes_adicionais && (
            <div className="danfe-section">
              <div className="danfe-section-header">
                <h3>INFORMAÇÕES ADICIONAIS</h3>
              </div>
              <div className="danfe-section-content">
                <div className="danfe-info-adicionais">
                  {nfData.informacoes_adicionais}
                </div>
              </div>
            </div>
          )}

          {/* Rodapé */}
          <div className="danfe-rodape">
            <div className="danfe-rodape-content">
              <p>RECEBEMOS DE CALIBRA COMERCIAL DE PNEUS LTDA OS PRODUTOS CONSTANTES DA NOTA FISCAL INDICADA AO LADO</p>
              <div className="danfe-rodape-signature">
                <div className="danfe-rodape-line"></div>
                <p>DATA DE RECEBIMENTO</p>
                <p>IDENTIFICAÇÃO E ASSINATURA DO RECEBEDOR</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
