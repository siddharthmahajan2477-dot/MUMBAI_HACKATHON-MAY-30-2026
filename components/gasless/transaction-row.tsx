"use client"

import { cn } from "@/lib/utils"
import { motion } from "framer-motion"
import { Check, ExternalLink } from "lucide-react"

interface TransactionRowProps {
  icon: string
  action: string
  detail: string
  timestamp: string
  txHash: string
  className?: string
}

export function TransactionRow({
  icon,
  action,
  detail,
  timestamp,
  txHash,
  className,
}: TransactionRowProps) {
  const truncatedHash = `#${txHash.slice(0, 6)}`

  return (
    <motion.div
      className={cn(
        "flex items-center justify-between p-4 rounded-xl",
        "hover:bg-white/5 transition-colors cursor-pointer group",
        className
      )}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
    >
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
          <Check className="w-5 h-5 text-green-400" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-lg">{icon}</span>
            <span className="text-white font-medium">{action}</span>
            <span className="text-slate-400">- {detail}</span>
          </div>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <span className="text-slate-500 text-sm">{timestamp}</span>
        <span className="bg-white/10 px-2 py-1 rounded text-xs font-mono text-slate-400">
          {truncatedHash}
        </span>
        <ExternalLink className="w-4 h-4 text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
    </motion.div>
  )
}
