"use client"

import type React from "react"
import { Warp } from "@paper-design/shaders-react"
import Image from "next/image"

import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { useState } from "react"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) throw error
      router.push("/dashboard")
      router.refresh()
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "Erro ao fazer login")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden">
      {/* Background shader */}
      <div className="absolute inset-0">
        <Warp
          style={{ height: "100%", width: "100%" }}
          proportion={0.45}
          softness={1}
          distortion={0.25}
          swirl={0.8}
          swirlIterations={10}
          shape="checks"
          shapeScale={0.1}
          scale={1}
          rotation={0}
          speed={1}
          colors={["hsl(210, 100%, 25%)", "hsl(200, 100%, 75%)", "hsl(220, 90%, 35%)", "hsl(190, 100%, 80%)"]}
        />
      </div>

      {/* Logo discreta no canto */}
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20">
        <div className="relative w-12 h-12 sm:w-16 sm:h-16 rounded-full overflow-hidden">
          <Image
            src="/images/logotipo-20callibras-20pneus-20.png"
            alt="Callibras Pneus"
            fill
            className="opacity-40 transition-opacity duration-300 filter brightness-110 contrast-110 drop-shadow-sm object-cover"
            priority
          />
        </div>
      </div>

      <div className="relative z-10 min-h-screen flex items-center justify-center px-8">
        <div className="max-w-2xl w-full text-center space-y-8">
          <h1 className="text-white text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-sans font-light italic">Bem-Vindo</h1>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="relative">
              <input
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                className="w-full px-6 py-4 text-lg bg-white/20 backdrop-blur-sm border border-white/30 rounded-full text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/50 transition-all duration-300"
                required
              />
            </div>

            <div className="relative">
              <input
                type="password"
                placeholder="Digite sua senha"
                value={password}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                className="w-full px-6 py-4 text-lg bg-white/20 backdrop-blur-sm border border-white/30 rounded-full text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/50 transition-all duration-300"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full px-6 py-4 text-lg bg-white rounded-full text-gray-800 font-medium hover:scale-105 transition-transform duration-300 mt-2 disabled:opacity-50"
            >
              {isLoading ? "Entrando..." : "Entrar"}
            </button>
          </form>

          {error && (
            <div className="p-4 text-sm text-red-400 bg-red-900/20 border border-red-400/30 rounded-full font-medium backdrop-blur-sm">
              {error}
            </div>
          )}

          <p className="text-white/90 text-lg font-sans font-light leading-relaxed">Sistema De Gestão Premium</p>

          <p className="text-white/80 text-base font-sans font-light leading-relaxed">Para Novos Usuários Contate O Administrador</p>
        </div>
      </div>
    </main>
  )
}
