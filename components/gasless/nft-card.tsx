"use client"

import { cn } from "@/lib/utils"
import { motion } from "framer-motion"
import { ExternalLink } from "lucide-react"

interface NFTCardProps {
  type: "certificate" | "badge" | "ticket"
  name: string
  tokenId?: string
  txHash?: string
  className?: string
}

const typeIcons = {
  certificate: "\uD83C\uDF93",
  badge: "\uD83C\uDFC5",
  ticket: "\uD83C\uDF9F\uFE0F",
}

const typeColors = {
  certificate: "from-purple-500/20 to-amber-500/20 border-purple-500/30",
  badge: "from-blue-500/20 to-cyan-500/20 border-blue-500/30",
  ticket: "from-pink-500/20 to-orange-500/20 border-pink-500/30",
}

export function NFTCard({ type, name, tokenId, txHash, className }: NFTCardProps) {
  return (
    <motion.div
      className={cn(
        "relative bg-gradient-to-br backdrop-blur-xl border rounded-2xl p-6 overflow-hidden",
        "transition-all duration-300 cursor-pointer group",
        "hover:scale-105 hover:shadow-[0_0_40px_rgba(139,92,246,0.3)]",
        typeColors[type],
        className
      )}
      whileHover={{ scale: 1.05 }}
      transition={{ duration: 0.3 }}
    >
      {/* Shine effect */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent transform -skew-x-12 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
      </div>

      <div className="relative z-10">
        <div className="text-5xl text-center mb-4">{typeIcons[type]}</div>
        <h3 className="text-lg font-bold text-white text-center mb-2">{name}</h3>
        {tokenId && (
          <span className="block text-center bg-white/10 px-3 py-1 rounded-full text-xs font-mono text-slate-400 mx-auto w-fit">
            Token #{tokenId}
          </span>
        )}
        {txHash && (
          <a
            href={`https://sepolia.basescan.org/tx/${txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex items-center justify-center gap-2 text-blue-400 text-sm opacity-0 group-hover:opacity-100 transition-opacity hover:text-blue-300 hover:underline"
            onClick={(e) => e.stopPropagation()}
          >
            View on BaseScan <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>
    </motion.div>
  )
}
