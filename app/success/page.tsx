"use client"

import { useEffect, useState, Suspense } from "react"
import { motion } from "framer-motion"
import { useRouter, useSearchParams } from "next/navigation"
import {
  PageWrapper,
  GlassCard,
  GradientButton,
  StatusBadge,
} from "@/components/gasless"
import { Check, Copy, ExternalLink, Twitter } from "lucide-react"
import { useWallet } from "@/lib/wallet-context"
import type { WalletTransaction } from "@/lib/types"

function SuccessContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { appendTransaction, address } = useWallet()
  const [copied, setCopied] = useState(false)
  const [showConfetti, setShowConfetti] = useState(true)
  const [recorded, setRecorded] = useState(false)

  const type = searchParams.get("type") || "transaction"
  const amount = searchParams.get("amount") || "0"
  const name = searchParams.get("name") || ""
  const course = searchParams.get("course") || ""
  const cause = searchParams.get("cause") || ""
  const nftType = searchParams.get("nftType") || ""
  // Real tx hash from URL — minting/payments pages pass &tx=0x...
  const txHash = searchParams.get("tx") || ""

  // Transactions are already recorded by the source functions (useContracts.ts, agents page)
  // before routing to this page, so we don't appendTransaction here to prevent duplicates.
  const handleCopy = async () => {
    if (!txHash) return
    await navigator.clipboard.writeText(txHash)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const getTitle = () => {
    switch (type) {
      case "donation":
        return `Donated ${amount} ETH to ${cause}!`
      case "certificate":
        return "Certificate Minted!"
      case "badge":
        return `Badge Claimed!`
      case "ticket":
        return `Ticket Minted!`
      case "send":
        return `Sent ${amount} Mock USD!`
      case "reward":
        return "Reward Claimed!"
      default:
        return "Transaction Successful!"
    }
  }

  const shareText = encodeURIComponent(
    `I just completed a gasless transaction on @GaslessX! Zero ETH fees, powered by Universal Gas Framework. Try it: gaslessx.com`
  )

  useEffect(() => {
    const timer = setTimeout(() => setShowConfetti(false), 3000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <PageWrapper>
      {/* Confetti Animation */}
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
          {Array.from({ length: 50 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-3 h-3 rounded-full"
              style={{
                left: `${Math.random() * 100}%`,
                backgroundColor: ["#3B82F6", "#8B5CF6", "#06B6D4", "#22C55E", "#F59E0B"][
                  Math.floor(Math.random() * 5)
                ],
              }}
              initial={{ y: -20, opacity: 1 }}
              animate={{
                y: "100vh",
                opacity: 0,
                rotate: Math.random() * 360,
              }}
              transition={{
                duration: 2 + Math.random() * 2,
                delay: Math.random() * 0.5,
                ease: "easeOut",
              }}
            />
          ))}
        </div>
      )}

      <div className="min-h-screen flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg">
          {/* Success Animation */}
          <motion.div
            className="text-center mb-8"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", duration: 0.5 }}
          >
            <div className="w-24 h-24 rounded-full bg-green-500 mx-auto flex items-center justify-center mb-6">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3 }}
              >
                <Check className="w-12 h-12 text-white" />
              </motion.div>
            </div>

            <motion.h1
              className="text-3xl font-bold text-white mb-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              Transaction Successful! {"🎉"}
            </motion.h1>

            <motion.p
              className="text-xl text-slate-400"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              {getTitle()}
            </motion.p>
          </motion.div>

          {/* Certificate Preview */}
          {type === "certificate" && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="mb-6"
            >
              <div className="relative">
                <div
                  className="absolute inset-0 rounded-2xl opacity-50"
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(139,92,246,0.4) 0%, rgba(245,158,11,0.4) 100%)",
                    filter: "blur(30px)",
                  }}
                />
                <div className="relative bg-gradient-to-br from-purple-900/50 to-amber-900/30 backdrop-blur-xl border-2 border-amber-500/50 rounded-2xl p-6 text-center">
                  <p className="text-amber-400 text-sm tracking-widest mb-2">{"📜"} CERTIFICATE</p>
                  <h3 className="text-2xl font-bold text-white mb-1">{name}</h3>
                  <p className="text-purple-300">{course}</p>
                  {txHash && (
                    <div className="mt-4">
                      <span className="bg-amber-500/20 text-amber-400 px-3 py-1 rounded-full text-sm font-mono">
                        #{txHash.slice(2, 8)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* Details Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <GlassCard glowColor="green" hover={false}>
              {/* TX Hash */}
              {txHash ? (
                <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl mb-4">
                  <div>
                    <p className="text-slate-400 text-sm">TX Hash</p>
                    <p className="font-mono text-white text-sm">
                      {txHash.slice(0, 20)}...{txHash.slice(-6)}
                    </p>
                  </div>
                  <button
                    onClick={handleCopy}
                    className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                  >
                    {copied ? (
                      <Check className="w-4 h-4 text-green-400" />
                    ) : (
                      <Copy className="w-4 h-4 text-white" />
                    )}
                  </button>
                </div>
              ) : (
                <div className="p-3 bg-white/5 rounded-xl mb-4 text-center">
                  <p className="text-slate-400 text-sm">Transaction confirmed on Base Sepolia</p>
                </div>
              )}

              {/* View on BaseScan */}
              {txHash && (
                <a
                  href={`https://sepolia.basescan.org/tx/${txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 p-3 bg-blue-500/20 text-blue-400 rounded-xl hover:bg-blue-500/30 transition-colors mb-4"
                >
                  View on BaseScan <ExternalLink className="w-4 h-4" />
                </a>
              )}

              {/* Gas Info */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">Gas paid:</span>
                  <StatusBadge status="success">$0.01 Mock USD</StatusBadge>
                </div>
              </div>

              {/* ETH Used */}
              <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-xl text-center mb-6">
                <p className="text-green-400 font-bold text-lg">ETH Used: $0.00 {"✅"}</p>
                <p className="text-slate-400 text-sm">You saved ~$2.50 in ETH gas fees</p>
                <div className="mt-2 h-2 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full w-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full" />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <a
                  href={`https://twitter.com/intent/tweet?text=${shareText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <GradientButton fullWidth>
                    <Twitter className="w-4 h-4" /> Share on Twitter
                  </GradientButton>
                </a>

                <button
                  onClick={() => router.push("/dashboard")}
                  className="w-full px-6 py-3 rounded-xl border border-white/20 text-white hover:bg-white/5 transition-colors"
                >
                  Go to Dashboard {"→"}
                </button>

                <button
                  onClick={() => router.push("/minting")}
                  className="w-full px-6 py-3 rounded-xl text-slate-400 hover:text-white transition-colors"
                >
                  Mint Another
                </button>
              </div>
            </GlassCard>
          </motion.div>
        </div>
      </div>
    </PageWrapper>
  )
}

export default function SuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-black flex items-center justify-center">
          <div className="text-white">Loading...</div>
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  )
}
