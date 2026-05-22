"use client"

import { cn } from "@/lib/utils"
import { motion, HTMLMotionProps } from "framer-motion"
import { Loader2 } from "lucide-react"
import { ReactNode } from "react"

interface GradientButtonProps extends Omit<HTMLMotionProps<"button">, "children"> {
  children: ReactNode
  variant?: "blue-purple" | "purple-pink" | "cyan-green" | "blue-cyan" | "green"
  size?: "sm" | "md" | "lg"
  loading?: boolean
  disabled?: boolean
  fullWidth?: boolean
  className?: string
}

const gradientStyles = {
  "blue-purple": "bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600",
  "purple-pink": "bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600",
  "cyan-green": "bg-gradient-to-r from-cyan-500 to-green-500 hover:from-cyan-600 hover:to-green-600",
  "blue-cyan": "bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600",
  "green": "bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600",
}

const sizeStyles = {
  sm: "px-4 py-2 text-sm",
  md: "px-6 py-3 text-base",
  lg: "px-8 py-4 text-lg",
}

const glowStyles = {
  "blue-purple": "shadow-[0_0_30px_rgba(99,102,241,0.4)]",
  "purple-pink": "shadow-[0_0_30px_rgba(168,85,247,0.4)]",
  "cyan-green": "shadow-[0_0_30px_rgba(34,197,94,0.4)]",
  "blue-cyan": "shadow-[0_0_30px_rgba(6,182,212,0.4)]",
  "green": "shadow-[0_0_30px_rgba(34,197,94,0.4)]",
}

export function GradientButton({
  children,
  variant = "blue-purple",
  size = "md",
  loading = false,
  disabled = false,
  fullWidth = false,
  className,
  ...props
}: GradientButtonProps) {
  return (
    <motion.button
      className={cn(
        "relative font-semibold text-white rounded-xl",
        "transition-all duration-300",
        gradientStyles[variant],
        sizeStyles[size],
        glowStyles[variant],
        fullWidth && "w-full",
        (disabled || loading) && "opacity-50 cursor-not-allowed",
        className
      )}
      whileHover={!disabled && !loading ? { scale: 1.02 } : undefined}
      whileTap={!disabled && !loading ? { scale: 0.98 } : undefined}
      disabled={disabled || loading}
      {...props}
    >
      <span className={cn("flex items-center justify-center gap-2", loading && "opacity-0")}>
        {children}
      </span>
      {loading && (
        <span className="absolute inset-0 flex items-center justify-center">
          <Loader2 className="w-5 h-5 animate-spin" />
        </span>
      )}
    </motion.button>
  )
}
