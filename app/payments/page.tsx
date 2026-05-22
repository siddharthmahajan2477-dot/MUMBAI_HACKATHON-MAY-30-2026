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
import { ArrowLeft, Info } from "lucide-react"


import { useWallet } from "@/lib/wallet-context"
import { useContracts } from "@/hooks/useContracts"
import { toast } from "sonner"
import { ExternalLink } from "lucide-react"

const causes = ["Child Health", "Education", "Environment"]

export default function PaymentsPage() {
  const router = useRouter()
  const { address, chainId } = useWallet()
  const { donate } = useContracts()
  const [selectedCause, setSelectedCause] = useState(causes[0])
  const [amount, setAmount] = useState("0.001")
  const [isProcessing, setIsProcessing] = useState(false)
  const [txHash, setTxHash] = useState<string | null>(null)
  const [currentStep, setCurrentStep] = useState<UGFStep | null>(null)

  const isOnBaseSepolia = chainId === 84532

  const handleDonate = async () => {
    if (!address) { toast.error("Please connect your wallet first."); return }
    if (!isOnBaseSepolia) { toast.error("Please switch to Base Sepolia network."); return }
    if (!amount || parseFloat(amount) <= 0) { toast.error("Enter a valid donation amount."); return }

    setIsProcessing(true)
    setTxHash(null)
    setCurrentStep("quote")

    try {
      const hash = await donate(selectedCause, amount, (state) => {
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
        setTxHash(hash)
        router.push(`/success?type=donation&amount=${amount}&cause=${selectedCause}&tx=${hash}`)
      }
    } catch {
      // Error toasts handled inside donate()
    } finally {
      setCurrentStep(null)
      setIsProcessing(false)
    }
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
          <h1 className="text-3xl font-bold text-white">{"\uD83D\uDCB8"} Payments</h1>
        </motion.div>

        {/* Donation Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <GlassCard glowColor="blue" hover={false} className="mb-6">
            <h2 className="text-2xl font-bold text-white mb-6">{"\u2764\uFE0F"} Make a Donation</h2>

            {/* Cause Selector */}
            <div className="mb-6">
              <label className="text-slate-400 text-sm mb-2 block">Select Cause</label>
              <div className="flex flex-wrap gap-2">
                {causes.map((cause) => (
                  <button
                    key={cause}
                    onClick={() => setSelectedCause(cause)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      selectedCause === cause
                        ? "bg-blue-500 text-white shadow-[0_0_20px_rgba(59,130,246,0.4)]"
                        : "bg-white/10 text-slate-300 hover:bg-white/20"
                    }`}
                  >
                    {cause}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <label className="text-slate-400 text-sm mb-2 block">Amount (ETH)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-mono">ETH</span>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  step="0.001"
                  min="0.001"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-14 py-4 text-2xl text-white text-center focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="0.001"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm">Base Sepolia ETH</span>
              </div>
            </div>

            {/* Gas Estimate */}
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl mb-6">
              <div className="flex items-center gap-2 text-slate-400">
                <Info className="w-4 h-4" />
                <span>Estimated gas: $0.01 Mock USD</span>
              </div>
              <StatusBadge status="success">No ETH required</StatusBadge>
            </div>

            {/* UGF Stepper */}
            {currentStep && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
              >
                <UGFStepper currentStep={currentStep} />
              </motion.div>
            )}

            {/* Donate Button */}
            <GradientButton
              fullWidth
              size="lg"
              onClick={handleDonate}
              loading={isProcessing}
              disabled={!amount || parseFloat(amount) <= 0 || isProcessing}
            >
              {address ? `Donate ${amount} ETH to ${selectedCause} →` : "Connect Wallet to Donate"}
            </GradientButton>

            {txHash && (
              <a
                href={`https://sepolia.basescan.org/tx/${txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex items-center gap-2 text-blue-400 text-sm hover:underline"
              >
                <ExternalLink className="w-4 h-4" />
                View transaction on BaseScan
              </a>
            )}
          </GlassCard>
        </motion.div>

        {/* Coming Soon Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <GlassCard glowColor="none" hover={false} className="relative opacity-60">
              <div className="absolute top-4 right-4 bg-slate-500/30 text-slate-400 px-3 py-1 rounded-full text-xs font-medium">
                Coming Soon
              </div>
              <h3 className="text-xl font-bold text-white mb-2">{"\uD83D\uDED2"} Checkout</h3>
              <p className="text-slate-400">One-click payments for products and services</p>
            </GlassCard>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <GlassCard glowColor="none" hover={false} className="relative opacity-60">
              <div className="absolute top-4 right-4 bg-slate-500/30 text-slate-400 px-3 py-1 rounded-full text-xs font-medium">
                Coming Soon
              </div>
              <h3 className="text-xl font-bold text-white mb-2">{"\uD83D\uDD04"} Subscription</h3>
              <p className="text-slate-400">Recurring payments for memberships</p>
            </GlassCard>
          </motion.div>
        </div>
      </main>
    </PageWrapper>
  )
}
