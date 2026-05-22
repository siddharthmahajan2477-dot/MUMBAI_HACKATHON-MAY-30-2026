"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { useRouter } from "next/navigation"
import { PageWrapper, GlassCard, GradientButton } from "@/components/gasless"
import { Check, Circle, ExternalLink } from "lucide-react"

interface Step {
  id: number
  title: string
  description: string
  buttonText: string
  action: () => void
}

export default function OnboardingPage() {
  const router = useRouter()
  const [completedSteps, setCompletedSteps] = useState<number[]>([])

  const markComplete = (stepId: number) => {
    if (!completedSteps.includes(stepId)) {
      setCompletedSteps([...completedSteps, stepId])
    }
  }

  const addBaseSepolia = async () => {
    if (typeof window !== "undefined" && (window as { ethereum?: { request: (args: { method: string; params?: unknown[] }) => Promise<unknown> } }).ethereum) {
      try {
        await (window as { ethereum: { request: (args: { method: string; params?: unknown[] }) => Promise<unknown> } }).ethereum.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: "0x14A34",
              chainName: "Base Sepolia",
              nativeCurrency: { name: "ETH", symbol: "ETH", decimals: 18 },
              rpcUrls: ["https://sepolia.base.org"],
              blockExplorerUrls: ["https://sepolia.basescan.org"],
            },
          ],
        })
        markComplete(2)
      } catch {
        console.log("User rejected network switch")
      }
    } else {
      window.open("https://metamask.io", "_blank")
    }
  }

  const steps: Step[] = [
    {
      id: 1,
      title: "Install MetaMask",
      description: "Add MetaMask browser extension to manage your wallet",
      buttonText: "Install MetaMask",
      action: () => {
        window.open("https://metamask.io", "_blank")
        markComplete(1)
      },
    },
    {
      id: 2,
      title: "Switch to Base Sepolia",
      description: "Add Base Sepolia testnet to your MetaMask. Chain ID: 84532",
      buttonText: "Add Network Automatically",
      action: addBaseSepolia,
    },
    {
      id: 3,
      title: "Get Mock USD",
      description: "Visit the UGF faucet and claim free Mock USD for transactions",
      buttonText: "Go to Faucet",
      action: () => {
        window.open("https://universalgasframework.com/faucets", "_blank")
        markComplete(3)
      },
    },
    {
      id: 4,
      title: "You're Ready!",
      description: "Mock USD is in your wallet. Let's go onchain.",
      buttonText: "Enter GaslessX",
      action: () => {
        markComplete(4)
        router.push("/login")
      },
    },
  ]

  const progressPercentage = (completedSteps.length / steps.length) * 100

  return (
    <PageWrapper>
      <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-xl">
          {/* Header */}
          <motion.div
            className="text-center mb-10"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-3xl font-bold text-white mb-2">Before You Start</h1>
            <p className="text-slate-400">Complete these steps to use GaslessX</p>
          </motion.div>

          {/* Step Cards */}
          <div className="space-y-4">
            {steps.map((step, index) => (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.15 }}
              >
                <GlassCard
                  glowColor={completedSteps.includes(step.id) ? "green" : "blue"}
                  hover={false}
                  className="flex items-center gap-4"
                >
                  {/* Step Number */}
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                      completedSteps.includes(step.id)
                        ? "bg-green-500"
                        : "bg-gradient-to-r from-blue-500 to-purple-500"
                    }`}
                  >
                    {completedSteps.includes(step.id) ? (
                      <Check className="w-5 h-5 text-white" />
                    ) : (
                      <span className="text-white font-bold">{step.id}</span>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1">
                    <h3 className="text-white font-bold mb-1">{step.title}</h3>
                    <p className="text-slate-400 text-sm">{step.description}</p>
                  </div>

                  {/* Action */}
                  <div className="flex-shrink-0">
                    {completedSteps.includes(step.id) ? (
                      <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center">
                        <Check className="w-5 h-5 text-green-400" />
                      </div>
                    ) : (
                      <GradientButton
                        size="sm"
                        onClick={step.action}
                        className="whitespace-nowrap"
                      >
                        {step.buttonText} {step.id < 4 && <ExternalLink className="w-3 h-3 ml-1" />}
                      </GradientButton>
                    )}
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>

          {/* Progress Bar */}
          <motion.div
            className="mt-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-slate-400 text-sm">Progress</span>
              <span className="text-slate-400 text-sm">{completedSteps.length} / {steps.length}</span>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${progressPercentage}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </motion.div>

          {/* Skip option */}
          <motion.div
            className="text-center mt-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            <button
              onClick={() => router.push("/login")}
              className="text-slate-500 hover:text-slate-400 text-sm transition-colors"
            >
              Skip for now
            </button>
          </motion.div>
        </div>
      </div>
    </PageWrapper>
  )
}
