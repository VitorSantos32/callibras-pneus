import { redirect } from "next/navigation"
import { getCurrentUser, isAdmin } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { DollarSign, TrendingUp, TrendingDown, Calendar, Plus, Filter, Edit, Eye } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FinanceiroClient, TransactionActions } from "@/components/financeiro-client"

export default async function FinanceiroPage() {
  const currentUser = await getCurrentUser()
  const userIsAdmin = await isAdmin()

  if (!currentUser || !userIsAdmin) {
    redirect("/dashboard")
  }

  const supabase = await createClient()

  // Buscar transações do banco de dados
  let transactions = []
  try {
    const { data, error } = await supabase
      .from("financial_transactions")
      .select("*")
      .order("created_at", { ascending: false })

    if (error) {
      console.warn("Tabela financial_transactions não encontrada, usando dados mock:", error.message)
      // Dados mock enquanto a tabela não é criada
      transactions = [
        {
          id: '1',
          type: 'income',
          category: 'sales',
          description: 'Venda de pneus - Cliente João Silva',
          amount: 1250.00,
          due_date: '2025-01-15',
          payment_date: '2025-01-15',
          status: 'paid',
          client_name: 'João Silva'
        },
        {
          id: '2',
          type: 'expense',
          category: 'supplies',
          description: 'Compra de pneus - Distribuidora Nacional',
          amount: 800.00,
          due_date: '2025-01-20',
          payment_date: null,
          status: 'pending',
          supplier_name: 'Distribuidora Nacional'
        }
      ]
    } else {
      transactions = data || []
    }
  } catch (err) {
    console.warn("Erro ao buscar transações, usando dados mock:", err)
    // Fallback para dados mock
    transactions = [
      {
        id: '1',
        type: 'income',
        category: 'sales',
        description: 'Sistema aguardando criação da tabela financial_transactions',
        amount: 0,
        due_date: new Date().toISOString().split('T')[0],
        payment_date: null,
        status: 'pending',
        client_name: 'Sistema'
      }
    ]
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400'
      case 'pending': return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400'
      case 'overdue': return 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400'
      default: return 'bg-gray-100 dark:bg-gray-900/30 text-gray-800 dark:text-gray-400'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'paid': return 'Pago'
      case 'pending': return 'Pendente'
      case 'overdue': return 'Vencido'
      default: return status
    }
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

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0)
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0)
  const balance = totalIncome - totalExpense

  const pendingPayments = transactions.filter(t => t.status === 'pending' || t.status === 'overdue').length
  const overduePayments = transactions.filter(t => t.status === 'overdue').length



  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Controle Financeiro</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Gerencie receitas, despesas e fluxo de caixa da oficina
          </p>
        </div>
        <FinanceiroClient transactions={transactions} />
      </div>

      {/* Financial Overview Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <Card className="bg-white dark:bg-[#0F0F12] border border-gray-200 dark:border-[#1F1F23]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Receitas</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600 dark:text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {formatCurrency(totalIncome)}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">este mês</p>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-[#0F0F12] border border-gray-200 dark:border-[#1F1F23]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Despesas</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600 dark:text-red-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">
              {formatCurrency(totalExpense)}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">este mês</p>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-[#0F0F12] border border-gray-200 dark:border-[#1F1F23]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Saldo</CardTitle>
            <DollarSign className={`h-4 w-4 ${balance >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${balance >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
              {formatCurrency(balance)}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">líquido</p>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-[#0F0F12] border border-gray-200 dark:border-[#1F1F23]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Pendências</CardTitle>
            <Calendar className="h-4 w-4 text-orange-600 dark:text-orange-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
              {pendingPayments}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {overduePayments > 0 && `${overduePayments} vencidas`}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Transactions Table */}
      <Card className="bg-white dark:bg-[#0F0F12] border border-gray-200 dark:border-[#1F1F23]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
            <DollarSign className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            Movimentações Financeiras
          </CardTitle>
          <CardDescription className="text-gray-600 dark:text-gray-400">
            Receitas e despesas da oficina
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {transactions.map((transaction) => (
              <div key={transaction.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-[#1F1F23] rounded-lg border border-gray-200 dark:border-[#2B2B30]">
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-lg ${
                    transaction.type === 'income'
                      ? 'bg-green-100 dark:bg-green-900/30'
                      : 'bg-red-100 dark:bg-red-900/30'
                  }`}>
                    {transaction.type === 'income' ? (
                      <TrendingUp className="h-4 w-4 text-green-600 dark:text-green-400" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-red-600 dark:text-red-400" />
                    )}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-gray-900 dark:text-white">{transaction.description}</span>
                      <span className="text-xs px-2 py-1 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                        {getCategoryText(transaction.category)}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Vencimento: {new Date(transaction.due_date).toLocaleDateString('pt-BR')}
                      {transaction.payment_date && ` • Pago em: ${new Date(transaction.payment_date).toLocaleDateString('pt-BR')}`}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className={`text-lg font-bold ${
                      transaction.type === 'income'
                        ? 'text-green-600 dark:text-green-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}>
                      {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                    </div>
                    <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium mt-1 ${getStatusColor(transaction.status)}`}>
                      {getStatusText(transaction.status)}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <TransactionActions transaction={transaction} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>


    </div>
  )
}
