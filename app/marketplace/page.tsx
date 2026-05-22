"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { useRouter } from "next/navigation"
import {
  PageWrapper,
  Navbar,
  GlassCard,
  GradientButton,
  StatusBadge,
  UGFStepper,
  UGFStep,
} from "@/components/gasless"
import { ArrowLeft, ShoppingCart, Info, CheckCircle2 } from "lucide-react"
import { useWallet } from "@/lib/wallet-context"
import { useContracts } from "@/hooks/useContracts"
import { toast } from "sonner"

const MARKETPLACE_ITEMS = [
  {
    id: "genesis-nft",
    name: "Genesis NFT",
    type: "certificate" as const,
    price: 50,
    description: "The official Genesis digital asset. Proof of early participation.",
    gradient: "purple-pink",
    icon: "💎",
  },
  {
    id: "early-adopter-badge",
    name: "Early Adopter Badge",
    type: "badge" as const,
    price: 20,
    description: "Digital achievement token for being one of the first users.",
    gradient: "green",
    icon: "🏅",
  },
  {
    id: "vip-ticket",
    name: "VIP Access Ticket",
    type: "ticket" as const,
    price: 100,
    description: "Digital event entry pass with premium perks and priority access.",
    gradient: "blue-cyan",
    icon: "🎟️",
  },
]

export default function MarketplacePage() {
  const router = useRouter()
  const { address, chainId } = useWallet()
  const { buyAsset } = useContracts()

  const [purchasingId, setPurchasingId] = useState<string | null>(null)
  const [currentStep, setCurrentStep] = useState<UGFStep | null>(null)

  const isOnBaseSepolia = chainId === 84532

  const handleBuy = async (item: typeof MARKETPLACE_ITEMS[0]) => {
    if (!address) {
      toast.error("Please connect your wallet first.")
      return
    }
    if (!isOnBaseSepolia) {
      toast.error("Please switch to Base Sepolia network.")
      return
    }

    setPurchasingId(item.id)
    setCurrentStep("quote")

    try {
      const hash = await buyAsset(item.name, item.price, item.type, (state) => {
        const stepMap: Record<string, UGFStep> = {
          quoting: "quote",
          settling: "settle",
          executing: "execute",
          confirming: "confirm",
        };
        const current = stepMap[state.status];
        if (current) setCurrentStep(current);
      })

      if (hash) {
        toast.success(`Successfully purchased ${item.name}!`)
        // Redirect to success page or dashboard
        router.push(`/dashboard`)
      }
    } finally {
      setCurrentStep(null)
      setPurchasingId(null)
    }
  }

  return (
    <PageWrapper>
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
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
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <ShoppingCart className="w-8 h-8" />
            Marketplace
          </h1>

          {/* Network warning */}
          {address && !isOnBaseSepolia && (
            <span className="ml-auto text-sm text-orange-400 bg-orange-500/10 border border-orange-500/20 px-3 py-1 rounded-full animate-pulse">
              ⚠️ Switch to Base Sepolia
            </span>
          )}
        </motion.div>

        <motion.div
          className="mb-8 p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl flex gap-3 items-start"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Info className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-blue-300 font-semibold mb-1">How it works</h3>
            <p className="text-blue-200/70 text-sm">
              Buy digital assets directly using <strong>Mock USD</strong>. The Mock USD you pay covers both the 
              <strong> price of the asset</strong> and the <strong>blockchain gas fee</strong> behind the scenes via UGF. 
              No ETH required!
            </p>
          </div>
        </motion.div>

        {/* Marketplace Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {MARKETPLACE_ITEMS.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + index * 0.1 }}
            >
              <GlassCard glowColor={item.gradient.includes("purple") ? "purple" : item.gradient.includes("blue") ? "blue" : "green"}>
                <div className="flex justify-between items-start mb-4">
                  <div className="text-4xl">{item.icon}</div>
                  <StatusBadge status="success" className="font-bold">
                    ${item.price} Mock USD
                  </StatusBadge>
                </div>
                
                <h3 className="text-xl font-bold text-white mb-2">{item.name}</h3>
                <p className="text-slate-400 text-sm mb-6 h-10">{item.description}</p>

                <div className="space-y-2 mb-6 text-sm text-slate-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Instant delivery</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Gasless transaction</span>
                  </div>
                </div>

                {/* UGF Stepper (shows only for the item being purchased) */}
                {purchasingId === item.id && currentStep && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="mb-4"
                  >
                    <UGFStepper currentStep={currentStep} />
                  </motion.div>
                )}

                <GradientButton
                  variant={item.gradient as any}
                  fullWidth
                  onClick={() => handleBuy(item)}
                  loading={purchasingId === item.id}
                  disabled={purchasingId !== null} // Disable all buttons while one is processing
                >
                  {address ? "Buy Now" : "Connect Wallet"}
                </GradientButton>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </main>
    </PageWrapper>
  )
}
