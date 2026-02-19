"use client"

import {
  BarChart3,
  Package,
  ShoppingCart,
  Wrench,
  Home,
  Users,
  Menu,
  FileText,
  Calendar,
  Truck,
  DollarSign,
} from "lucide-react"

import Link from "next/link"
import { useState } from "react"
import Image from "next/image"
import { usePathname } from "next/navigation"

interface SidebarProps {
  userRole: string
}

export function Sidebar({ userRole }: SidebarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const pathname = usePathname()

  function handleNavigation() {
    setIsMobileMenuOpen(false)
  }

  function NavItem({
    href,
    icon: Icon,
    children,
  }: {
    href: string
    icon: any
    children: React.ReactNode
  }) {
    const isActive = pathname === href
    return (
      <Link
        href={href}
        onClick={handleNavigation}
        className={`flex items-center px-3 py-2 text-sm rounded-md transition-colors ${
          isActive
            ? "bg-gray-100 dark:bg-[#1F1F23] text-gray-900 dark:text-white"
            : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-[#1F1F23]"
        }`}
      >
        <Icon className="h-4 w-4 mr-3 flex-shrink-0" />
        {children}
      </Link>
    )
  }

  return (
    <>
      <button
        type="button"
        className="lg:hidden fixed top-4 left-4 z-[70] p-2 rounded-lg bg-white dark:bg-[#0F0F12] shadow-md"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      >
        <Menu className="h-5 w-5 text-gray-600 dark:text-gray-300" />
      </button>
      <nav
        className={`
                fixed inset-y-0 left-0 z-[70] w-64 bg-white dark:bg-[#0F0F12] transform transition-transform duration-200 ease-in-out
                lg:translate-x-0 lg:static lg:w-64 border-r border-gray-200 dark:border-[#1F1F23]
                ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"}
            `}
      >
        <div className="h-full flex flex-col">
          <Link
            href="/dashboard"
            className="h-16 px-6 flex items-center border-b border-gray-200 dark:border-[#1F1F23]"
          >
            <div className="flex items-center gap-3">
              <Image
                src="/images/logotipo-20callibras-20pneus-20.png"
                alt="Callibras Pneus"
                width={32}
                height={32}
                className="flex-shrink-0"
              />
              <span className="text-lg font-semibold text-gray-900 dark:text-white">
                Callibras Pneus
              </span>
            </div>
          </Link>

          <div className="flex-1 overflow-y-auto py-6 px-4">
            <div className="space-y-8">
              <div>
                <div className="px-3 mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Visão Geral
                </div>
                <div className="space-y-2 ml-1">
                  <NavItem href="/dashboard" icon={Home}>
                    Dashboard
                  </NavItem>
                </div>
              </div>

              <div>
                <div className="px-3 mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Operações
                </div>
                <div className="space-y-2 ml-1">
                  <NavItem href="/produtos" icon={Package}>
                    Produtos
                  </NavItem>
                  <NavItem href="/vendas" icon={ShoppingCart}>
                    Vendas
                  </NavItem>
                  <NavItem href="/atendimentos" icon={Wrench}>
                    Atendimentos
                  </NavItem>
                  <NavItem href="/agendamentos" icon={Calendar}>
                    Agendamentos
                  </NavItem>
                  <NavItem href="/notas-fiscais" icon={FileText}>
                    Notas Fiscais
                  </NavItem>
                </div>
              </div>

              {userRole === "admin" && (
                <div>
                  <div className="px-3 mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Gestão
                  </div>
                  <div className="space-y-2 ml-1">
                    <NavItem href="/fornecedores" icon={Truck}>
                      Fornecedores
                    </NavItem>
                    <NavItem href="/financeiro" icon={DollarSign}>
                      Financeiro
                    </NavItem>
                    <NavItem href="/funcionarios" icon={Users}>
                      Funcionários
                    </NavItem>
                    <NavItem href="/relatorios" icon={BarChart3}>
                      Relatórios
                    </NavItem>
                  </div>
                </div>
              )}
            </div>
          </div>


        </div>
      </nav>

      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-[65] lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </>
  )
}
