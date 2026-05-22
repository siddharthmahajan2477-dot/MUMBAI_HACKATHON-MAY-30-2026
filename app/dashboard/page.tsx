"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import {
  PageWrapper,
  Navbar,
  StatCard,
  FeatureCard,
  TransactionRow,
  GlassCard,
  GradientButton,
} from "@/components/gasless"
import { DollarSign, Image, Activity, ExternalLink, Loader2 } from "lucide-react"
import Link from "next/link"
import { useWallet } from "@/lib/wallet-context"
import { claimDevMockUSD } from "@/lib/contracts"
import { toast } from "sonner"

const TX_ICONS: Record<string, string> = {
  mint: "🎨",
  donate: "❤️",
  send: "📤",
  claim: "🏅",
}

export default function DashboardPage() {
  const { address, mockUsdBalance, nftsOwned, transactions, signer, refreshAll } = useWallet()
  const [isClaiming, setIsClaiming] = useState(false)

  const showFaucetButton = parseFloat(mockUsdBalance) < 10

  const handleGetFunds = async () => {
    if (!signer) {
      toast.error("Connect your wallet first.")
      return
    }
    setIsClaiming(true)
    try {
      await claimDevMockUSD(signer)
      await refreshAll()
      toast.success("Mock USD claimed! 🎉")
    } catch (err: unknown) {
      const e = err as { message?: string }
      toast.error("Auto-claim failed", {
        description: (
          <span>
            Try manually:{" "}
            <a
              href="https://universalgasframework.com/faucets"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 underline"
            >
              UGF Faucet
            </a>{" "}
            ·{" "}
            <a
              href="https://alchemy.com/faucets/base-sepolia"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 underline"
            >
              Alchemy Faucet
            </a>
          </span>
        ) as unknown as string,
      })
      console.error(e?.message)
    } finally {
      setIsClaiming(false)
    }
  }

  const formatTimestamp = (ts: number) => {
    const diff = Date.now() - ts
    if (diff < 60_000) return "just now"
    if (diff < 3_600_000) return `${Math.floor(diff / 60_000)} min ago`
    if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)} hr ago`
    return new Date(ts).toLocaleDateString()
  }

  const recentTxs = transactions.slice(0, 5)

  return (
    <PageWrapper>
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <p className="text-slate-400 mb-1">Welcome back,</p>
          <h1 className="text-3xl font-bold text-white mb-2">
            {address ? `${address.slice(0, 6)}...${address.slice(-4)}` : "Guest"}
          </h1>
          <p className="text-slate-400">What would you like to do today?</p>
        </motion.div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          {/* Balance card with optional faucet button */}
          <div className="flex flex-col gap-2">
            <StatCard
              title="Mock USD Balance"
              value={`$${mockUsdBalance}`}
              icon={DollarSign}
              iconColor="blue"
            />
            {showFaucetButton && address && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <GradientButton
                  fullWidth
                  size="sm"
                  onClick={handleGetFunds}
                  loading={isClaiming}
                  disabled={isClaiming}
                >
                  {isClaiming ? (
                    <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Claiming...</>
                  ) : (
                    "⛽ Get test funds"
                  )}
                </GradientButton>
              </motion.div>
            )}
          </div>

          <StatCard
            title="NFTs Owned"
            value={nftsOwned}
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

        {/* Feature Cards */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <FeatureCard
            title="Payments"
            description="Donate, checkout, subscribe onchain"
            icon={"💸"}
            tags={["Donation", "Checkout", "Subscription"]}
            href="/payments"
            gradient="blue-cyan"
          />
          <FeatureCard
            title="Marketplace"
            description="Buy NFTs, Badges, and Tickets"
            icon={"🛒"}
            tags={["NFT", "Badge", "Ticket"]}
            href="/marketplace"
            gradient="purple-pink"
            featured
          />
          <FeatureCard
            title="Wallet & Agents"
            description="Send tokens, claim rewards, AI wallet"
            icon={"🤖"}
            tags={["Send", "Rewards", "AI Agent"]}
            href="/agents"
            gradient="cyan-green"
          />
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white">Recent Activity</h2>
            <Link
              href="https://sepolia.basescan.org"
              target="_blank"
              className="flex items-center gap-2 text-blue-400 text-sm hover:text-blue-300 transition-colors"
            >
              View all on BaseScan <ExternalLink className="w-4 h-4" />
            </Link>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden">
            {recentTxs.length === 0 ? (
              <GlassCard glowColor="none" hover={false} className="text-center py-10">
                <p className="text-slate-400">No transactions yet.</p>
                <p className="text-slate-500 text-sm mt-1">
                  Mint an NFT or make a donation to get started!
                </p>
              </GlassCard>
            ) : (
              recentTxs.map((tx, index) => (
                <TransactionRow
                  key={tx.hash + index}
                  icon={TX_ICONS[tx.type] ?? "⚡"}
                  action={tx.description}
                  detail={tx.amount !== "0" ? `${tx.amount} ETH` : tx.nftType ?? ""}
                  timestamp={formatTimestamp(tx.timestamp)}
                  txHash={tx.hash}
                />
              ))
            )}
          </div>
        </motion.div>
      </main>
    </PageWrapper>
  )
}
