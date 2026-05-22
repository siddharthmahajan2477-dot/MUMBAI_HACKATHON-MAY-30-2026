"use client"

import { cn } from "@/lib/utils"
import { Check, X, AlertCircle } from "lucide-react"

interface StatusBadgeProps {
  status: "success" | "error" | "warning" | "pending"
  children: React.ReactNode
  className?: string
}

const statusStyles = {
  success: "bg-green-500/20 text-green-400 border-green-500/30",
  error: "bg-red-500/20 text-red-400 border-red-500/30",
  warning: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  pending: "bg-slate-500/20 text-slate-400 border-slate-500/30",
}

const statusIcons = {
  success: Check,
  error: X,
  warning: AlertCircle,
  pending: null,
}

export function StatusBadge({ status, children, className }: StatusBadgeProps) {
  const Icon = statusIcons[status]

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium border",
        statusStyles[status],
        className
      )}
    >
      {Icon && <Icon className="w-3.5 h-3.5" />}
      {children}
    </span>
  )
}
