"use client"

import { cn } from "@/lib/utils"
import { motion } from "framer-motion"
import { useEffect, useState } from "react"
import { LucideIcon } from "lucide-react"

interface StatCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  iconColor?: "blue" | "purple" | "cyan" | "green"
  animateValue?: boolean
  className?: string
}

const iconColorStyles = {
  blue: "text-blue-400 bg-blue-500/20",
  purple: "text-purple-400 bg-purple-500/20",
  cyan: "text-cyan-400 bg-cyan-500/20",
  green: "text-green-400 bg-green-500/20",
}

export function StatCard({
  title,
  value,
  icon: Icon,
  iconColor = "blue",
  animateValue = true,
  className,
}: StatCardProps) {
  const [displayValue, setDisplayValue] = useState(animateValue ? 0 : value)
  const numericValue = typeof value === "string" ? parseFloat(value.replace(/[^0-9.]/g, "")) : value

  useEffect(() => {
    if (!animateValue || typeof numericValue !== "number" || isNaN(numericValue)) {
      setDisplayValue(value)
      return
    }

    const duration = 1000
    const steps = 30
    const increment = numericValue / steps
    let current = 0
    let step = 0

    const timer = setInterval(() => {
      step++
      current += increment
      if (step >= steps) {
        setDisplayValue(value)
        clearInterval(timer)
      } else {
        const prefix = typeof value === "string" && value.startsWith("$") ? "$" : ""
        setDisplayValue(prefix + current.toFixed(typeof value === "string" && value.includes(".") ? 2 : 0))
      }
    }, duration / steps)

    return () => clearInterval(timer)
  }, [value, animateValue, numericValue])

  return (
    <motion.div
      className={cn(
        "bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6",
        "border-t-2 border-t-blue-500/50",
        className
      )}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-slate-400 text-sm mb-1">{title}</p>
          <p className="text-2xl font-bold text-white">{displayValue}</p>
        </div>
        <div className={cn("p-3 rounded-xl", iconColorStyles[iconColor])}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </motion.div>
  )
}
