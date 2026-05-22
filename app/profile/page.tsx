"use client"

import { motion } from "framer-motion"
import { useRouter } from "next/navigation"
import {
  PageWrapper,
  Navbar,
  GlassCard,
  StatCard,
  NFTCard,
  GradientButton,
} from "@/components/gasless"
import { ArrowLeft, Copy, Check, DollarSign, Image, Activity, ExternalLink } from "lucide-react"
import { useState } from "react"
import { useWallet, deriveInitials } from "@/lib/wallet-context"
import { useContracts } from "@/hooks/useContracts"

export default function ProfilePage() {
  const router = useRouter()
  const { address, mockUsdBalance, transactions, nftsOwned } = useWallet()
  const { ownedNFTs, isFetchingNFTs, nativeBalance } = useContracts()
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    if (!address) return
    await navigator.clipboard.writeText(address)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // Gradient derived from wallet address
  const gradientColors = address
    ? [
        `hsl(${parseInt(address.slice(2, 4), 16) % 360}, 70%, 50%)`,
        `hsl(${parseInt(address.slice(4, 6), 16) % 360}, 70%, 50%)`,
      ]
    : ["#333", "#111"]

  const initials = address ? deriveInitials(address) : "??"

  const formatTimestamp = (ts: number) => {
    const diff = Date.now() - ts
    if (diff < 60_000) return "just now"
    if (diff < 3_600_000) return `${Math.floor(diff / 60_000)} min ago`
    if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)} hr ago`
    return new Date(ts).toLocaleDateString()
  }

  return (
    <PageWrapper>
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button & Title */}
        <motion.div
          className="flex items-center gap-4 mb-8"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <button
            onClick={() => router.push("/dashboard")}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <h1 className="text-3xl font-bold text-white">{"👤"} My Profile</h1>
        </motion.div>

        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <GlassCard glowColor="blue" hover={false} className="text-center">
            {/* Avatar with initials */}
            <div
              className="w-24 h-24 rounded-full mx-auto mb-4 flex items-center justify-center text-2xl font-bold text-white"
              style={{
                background: `linear-gradient(135deg, ${gradientColors[0]}, ${gradientColors[1]})`,
              }}
            >
              {initials}
            </div>

            {/* Wallet Address */}
            <p className="font-mono text-white mb-2">{address || "Not connected"}</p>

            {/* Network Badge */}
            <span className="inline-block bg-blue-500/20 text-blue-400 px-3 py-1 rounded-full text-sm font-medium mb-4">
              Base Sepolia
            </span>

            {/* Copy Button */}
            <div>
              <GradientButton size="sm" onClick={handleCopy}>
                {copied ? (
                  <><Check className="w-4 h-4" /> Copied!</>
                ) : (
                  <><Copy className="w-4 h-4" /> Copy Address</>
                )}
              </GradientButton>
            </div>
          </GlassCard>
        </motion.div>

        {/* Stats Row — all live from context */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <StatCard
            title="Mock USD Balance"
            value={`$${mockUsdBalance}`}
            icon={DollarSign}
            iconColor="blue"
          />
          <StatCard
            title="NFTs Owned"
            value={isFetchingNFTs ? "..." : nftsOwned}
            icon={Image}
            iconColor="purple"
          />
          <StatCard
            title="Transactions"
            value={transactions.length}
            icon={Activity}
            iconColor="cyan"
          />
        </div>

        {/* NFT Collection */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <h2 className="text-xl font-bold text-white mb-4">My NFT Collection</h2>

          {isFetchingNFTs ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white/5 border border-white/10 rounded-2xl h-32 animate-pulse" />
              ))}
            </div>
          ) : ownedNFTs.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {ownedNFTs.map((nft, index) => (
                <motion.div
                  key={`${nft.contractType}-${nft.tokenId}`}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.1 * index }}
                >
                  <NFTCard
                    type={nft.contractType}
                    name={nft.metadata?.name || `${nft.contractType} #${nft.tokenId}`}
                    tokenId={nft.tokenId}
                    txHash={nft.txHash}
                  />
                </motion.div>
              ))}
            </div>
          ) : (
            <GlassCard glowColor="none" hover={false} className="text-center py-12">
              <p className="text-slate-400 mb-4">No NFTs yet</p>
              <GradientButton onClick={() => router.push("/marketplace")}>
                Buy your first one!
              </GradientButton>
            </GlassCard>
          )}
        </motion.div>

        {/* Transaction History — live from context */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="text-xl font-bold text-white mb-4">Transaction History</h2>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden">
            {transactions.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-slate-400">No transactions yet.</p>
                <p className="text-slate-500 text-sm mt-1">
                  Your on-chain history will appear here.
                </p>
              </div>
            ) : (
              transactions.map((tx, index) => (
                <motion.div
                  key={tx.hash + index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * index }}
                  className={`flex items-center justify-between p-4 hover:bg-white/5 transition-colors ${
                    index !== transactions.length - 1 ? "border-b border-white/5" : ""
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        tx.status === "success" ? "bg-green-500/20" : "bg-red-500/20"
                      }`}
                    >
                      <Check
                        className={`w-5 h-5 ${
                          tx.status === "success" ? "text-green-400" : "text-red-400"
                        }`}
                      />
                    </div>
                    <div>
                      <p className="text-white font-medium">{tx.description}</p>
                      <p className="text-slate-400 text-sm">
                        {tx.amount !== "0" ? `${tx.amount} ETH` : tx.nftType ?? tx.type}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-slate-500 text-sm">{formatTimestamp(tx.timestamp)}</span>
                    <span className="bg-white/10 px-2 py-1 rounded text-xs font-mono text-slate-400">
                      #{tx.hash.slice(2, 8)}
                    </span>
                    <a
                      href={`https://sepolia.basescan.org/tx/${tx.hash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-500 hover:text-blue-400 transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </motion.div>
      </main>
    </PageWrapper>
  )
}

