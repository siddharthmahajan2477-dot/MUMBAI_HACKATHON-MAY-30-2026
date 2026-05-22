"use client"

import { cn } from "@/lib/utils"
import { motion, HTMLMotionProps } from "framer-motion"
import { ReactNode } from "react"

interface GlassCardProps extends Omit<HTMLMotionProps<"div">, "children"> {
  children: ReactNode
  glowColor?: "blue" | "purple" | "cyan" | "green" | "none"
  hover?: boolean
  className?: string
}

const glowStyles = {
  blue: "hover:shadow-[0_0_40px_rgba(59,130,246,0.3)] hover:border-blue-500/30",
  purple: "hover:shadow-[0_0_40px_rgba(139,92,246,0.3)] hover:border-purple-500/30",
  cyan: "hover:shadow-[0_0_40px_rgba(6,182,212,0.3)] hover:border-cyan-500/30",
  green: "hover:shadow-[0_0_40px_rgba(34,197,94,0.3)] hover:border-green-500/30",
  none: "",
}

const staticGlowStyles = {
  blue: "shadow-[0_0_40px_rgba(59,130,246,0.2)] border-blue-500/20",
  purple: "shadow-[0_0_40px_rgba(139,92,246,0.2)] border-purple-500/20",
  cyan: "shadow-[0_0_40px_rgba(6,182,212,0.2)] border-cyan-500/20",
  green: "shadow-[0_0_40px_rgba(34,197,94,0.2)] border-green-500/20",
  none: "",
}

export function GlassCard({
  children,
  glowColor = "blue",
  hover = true,
  className,
  ...props
}: GlassCardProps) {
  return (
    <motion.div
      className={cn(
        "bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6",
        "transition-all duration-300",
        staticGlowStyles[glowColor],
        hover && glowStyles[glowColor],
        hover && "hover:scale-[1.02]",
        className
      )}
      whileHover={hover ? { scale: 1.02 } : undefined}
      transition={{ duration: 0.3 }}
      {...props}
    >
      {children}
    </motion.div>
  )
}
