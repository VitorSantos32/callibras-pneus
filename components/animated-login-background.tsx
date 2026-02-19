"use client"

import { useEffect, useRef } from "react"

interface Orb {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  color: string
  targetX: number
  targetY: number
}

export function AnimatedLoginBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const orbsRef = useRef<Orb[]>([])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d", { alpha: true })
    if (!ctx) return

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const initOrbs = () => {
      const colors = ["#EF4444", "#FCD34D", "#DC2626", "#FBBF24", "#F87171"]
      orbsRef.current = []

      for (let i = 0; i < 8; i++) {
        orbsRef.current.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height * 0.5,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.3,
          radius: Math.random() * 60 + 40,
          color: colors[i % colors.length],
          targetX: Math.random() * canvas.width,
          targetY: Math.random() * canvas.height * 0.5,
        })
      }
    }

    initOrbs()

    let animationFrameId: number
    let time = 0

    const drawWave = (yOffset: number, wavelength: number, amplitude: number, color: string, alpha: number) => {
      ctx.fillStyle = color
      ctx.globalAlpha = alpha
      ctx.beginPath()
      ctx.moveTo(0, canvas.height)

      for (let x = 0; x < canvas.width; x += 5) {
        const y = yOffset + Math.sin((x + time) / wavelength) * amplitude
        ctx.lineTo(x, y)
      }

      ctx.lineTo(canvas.width, canvas.height)
      ctx.closePath()
      ctx.fill()
    }

    const drawOrbs = () => {
      orbsRef.current.forEach((orb, index) => {
        // Movimento suave em direção aos pontos alvo
        orb.x += (orb.targetX - orb.x) * 0.002
        orb.y += (orb.targetY - orb.y) * 0.002

        // Ocasionalmente escolher novo alvo
        if (Math.random() < 0.001) {
          orb.targetX = Math.random() * canvas.width
          orb.targetY = Math.random() * canvas.height * 0.5
        }

        // Glow externo suave
        const glowGradient = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.radius * 1.5)
        glowGradient.addColorStop(0, orb.color + "40")
        glowGradient.addColorStop(0.5, orb.color + "20")
        glowGradient.addColorStop(1, orb.color + "00")

        ctx.globalAlpha = 0.4
        ctx.fillStyle = glowGradient
        ctx.beginPath()
        ctx.arc(orb.x, orb.y, orb.radius * 1.5, 0, Math.PI * 2)
        ctx.fill()

        // Núcleo luminoso principal
        const coreGradient = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.radius)
        coreGradient.addColorStop(0, orb.color + "FF")
        coreGradient.addColorStop(0.7, orb.color + "80")
        coreGradient.addColorStop(1, orb.color + "00")

        ctx.globalAlpha = 0.7
        ctx.fillStyle = coreGradient
        ctx.beginPath()
        ctx.arc(orb.x, orb.y, orb.radius, 0, Math.PI * 2)
        ctx.fill()
      })

      ctx.globalAlpha = 0.15
      for (let i = 0; i < orbsRef.current.length; i++) {
        for (let j = i + 1; j < orbsRef.current.length; j++) {
          const dx = orbsRef.current[i].x - orbsRef.current[j].x
          const dy = orbsRef.current[i].y - orbsRef.current[j].y
          const distance = Math.sqrt(dx * dx + dy * dy)

          if (distance < 400) {
            ctx.strokeStyle = orbsRef.current[i].color
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(orbsRef.current[i].x, orbsRef.current[i].y)
            ctx.lineTo(orbsRef.current[j].x, orbsRef.current[j].y)
            ctx.stroke()
          }
        }
      }
    }

    const animate = () => {
      // Gradiente de fundo
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height)
      gradient.addColorStop(0, "#0F172A")
      gradient.addColorStop(0.5, "#1E293B")
      gradient.addColorStop(1, "#0F172A")
      ctx.globalAlpha = 1
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Ondas animadas
      drawWave(canvas.height * 0.6, 150, 40, "#EF4444", 0.15)
      drawWave(canvas.height * 0.65, 200, 50, "#FCD34D", 0.1)
      drawWave(canvas.height * 0.7, 250, 60, "#DC2626", 0.08)
      drawWave(canvas.height * 0.75, 300, 35, "#FBBF24", 0.12)

      // Orbes flutuantes
      drawOrbs()

      // Glow central sutil
      ctx.globalAlpha = 0.05
      ctx.fillStyle = "#FCD34D"
      ctx.beginPath()
      ctx.arc(canvas.width / 2, canvas.height / 2, 400, 0, Math.PI * 2)
      ctx.fill()

      time += 1
      animationFrameId = requestAnimationFrame(animate)
    }

    animate()

    const handleResize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    window.addEventListener("resize", handleResize)

    return () => {
      window.removeEventListener("resize", handleResize)
      cancelAnimationFrame(animationFrameId)
    }
  }, [])

  return <canvas ref={canvasRef} className="fixed inset-0 w-full h-full pointer-events-none" />
}
