"use client"

import { cn } from "@/lib/utils"
import { Copy, Check } from "lucide-react"
import { useState } from "react"

interface WalletBadgeProps {
  address: string
  truncate?: boolean
  copyable?: boolean
  className?: string
}

export function WalletBadge({
  address,
  truncate = true,
  copyable = true,
  className,
}: WalletBadgeProps) {
  const [copied, setCopied] = useState(false)

  const displayAddress = truncate
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : address

  const handleCopy = async () => {
    await navigator.clipboard.writeText(address)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div
      className={cn(
        "flex items-center gap-2 bg-white/10 rounded-full px-4 py-2 text-sm font-mono",
        copyable && "cursor-pointer hover:bg-white/15 transition-colors",
        className
      )}
      onClick={copyable ? handleCopy : undefined}
    >
      <span className="text-white">{displayAddress}</span>
      {copyable && (
        copied ? (
          <Check className="w-4 h-4 text-green-400" />
        ) : (
          <Copy className="w-4 h-4 text-slate-400" />
        )
      )}
    </div>
  )
}
