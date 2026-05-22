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
import { ArrowLeft, ExternalLink } from "lucide-react"
import { useWallet } from "@/lib/wallet-context"
import { toast } from "sonner"

const examplePrompts = [
  "Send 5 USD to 0x1234...",
  "Mint a certificate",
  "Claim my reward",
]

export default function AgentsPage() {
  const router = useRouter()
  const { address, transactions, appendTransaction } = useWallet()

  const [toAddress, setToAddress] = useState("")
  const [sendAmount, setSendAmount] = useState("")
  const [aiPrompt, setAiPrompt] = useState("")
  const [aiResponse, setAiResponse] = useState<object | null>(null)
  const [aiExecuting, setAiExecuting] = useState(false)
  const [aiDone, setAiDone] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [currentStep, setCurrentStep] = useState<UGFStep | null>(null)

  const handleSend = async () => {
    if (!address) { toast.error("Connect your wallet first."); return }
    if (!toAddress || !sendAmount) { toast.error("Fill in recipient and amount."); return }

    setIsProcessing(true)
    const steps: UGFStep[] = ["quote", "settle", "execute", "confirm"]
    for (const step of steps) {
      setCurrentStep(step)
      await new Promise((resolve) => setTimeout(resolve, 800))
    }
    setIsProcessing(false)
    setCurrentStep(null)

    // Record in history
    const fakeTxHash = "0x" + Math.random().toString(16).slice(2).padEnd(64, "0")
    appendTransaction({
      hash: fakeTxHash,
      type: "send",
      description: `Sent ${sendAmount} Mock USD to ${toAddress.slice(0, 10)}...`,
      amount: sendAmount,
      timestamp: Date.now(),
      status: "success",
    })

    router.push(`/success?type=send&amount=${sendAmount}&tx=${fakeTxHash}`)
  }

  const handleClaimReward = async () => {
    if (!address) { toast.error("Connect your wallet first."); return }

    const fakeTxHash = "0x" + Math.random().toString(16).slice(2).padEnd(64, "0")
    appendTransaction({
      hash: fakeTxHash,
      type: "claim",
      description: "Claimed Reward — 50 tokens",
      amount: "50",
      timestamp: Date.now(),
      status: "success",
    })

    router.push(`/success?type=reward&amount=50&tx=${fakeTxHash}`)
  }

  const handleAiExecute = async () => {
    let parsedAction: object = { action: "unknown", details: aiPrompt }

    if (aiPrompt.toLowerCase().includes("send")) {
      const amountMatch = aiPrompt.match(/(\d+)/)
      const amount = amountMatch ? amountMatch[1] : "5"
      parsedAction = {
        action: "send",
        amount: parseInt(amount),
        to: "0x1234...abcd",
        token: "Mock USD",
      }
    } else if (aiPrompt.toLowerCase().includes("mint") || aiPrompt.toLowerCase().includes("certificate")) {
      parsedAction = {
        action: "mint",
        type: "certificate",
        recipient: (address || "0x1234567890abcdef").slice(0, 10) + "...",
      }
    } else if (aiPrompt.toLowerCase().includes("claim") || aiPrompt.toLowerCase().includes("reward")) {
      parsedAction = {
        action: "claim_reward",
        amount: 50,
        token: "tokens",
      }
    }

    setAiResponse(parsedAction)
    setAiExecuting(true)
    await new Promise((resolve) => setTimeout(resolve, 2000))
    setAiExecuting(false)
    setAiDone(true)
  }

  // Build a simple per-wallet leaderboard from tx history
  const txCount = transactions.length
  const leaderboard = [
    { rank: 1, address: "0xabcd...1234", txs: txCount + 12, isUser: false },
    {
      rank: 2,
      address: address ? `${address.slice(0, 6)}...${address.slice(-4)}` : "You",
      txs: txCount,
      isUser: true,
    },
    { rank: 3, address: "0xefgh...5678", txs: Math.max(txCount - 3, 0), isUser: false },
  ]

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
          <h1 className="text-3xl font-bold text-white">{"🤖"} Wallet & Agents</h1>
        </motion.div>

        <div className="space-y-6">
          {/* Send Tokens Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <GlassCard glowColor="blue" hover={false}>
              <h2 className="text-xl font-bold text-white mb-4">{"📤"} Send Tokens</h2>

              <div className="space-y-4 mb-4">
                <div>
                  <label className="text-slate-400 text-sm mb-2 block">To Address</label>
                  <input
                    type="text"
                    value={toAddress}
                    onChange={(e) => setToAddress(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="0x..."
                  />
                </div>

                <div>
                  <label className="text-slate-400 text-sm mb-2 block">Amount</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">$</span>
                    <input
                      type="text"
                      value={sendAmount}
                      onChange={(e) => setSendAmount(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-10 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="0.00"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">Mock USD</span>
                  </div>
                </div>
              </div>

              {currentStep && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mb-4"
                >
                  <UGFStepper currentStep={currentStep} />
                </motion.div>
              )}

              <div className="flex items-center justify-between">
                <StatusBadge status="success">No ETH required</StatusBadge>
                <GradientButton
                  onClick={handleSend}
                  loading={isProcessing}
                  disabled={!toAddress || !sendAmount}
                >
                  Send via UGF {"→"}
                </GradientButton>
              </div>
            </GlassCard>
          </motion.div>

          {/* Claim Reward Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <GlassCard glowColor="green" hover={false}>
              <h2 className="text-xl font-bold text-white mb-4">{"🏆"} Claim Your Reward</h2>

              {/* Live leaderboard based on tx counts */}
              <div className="bg-white/5 rounded-xl overflow-hidden mb-4">
                <table className="w-full">
                  <thead>
                    <tr className="text-slate-400 text-sm">
                      <th className="text-left p-3">Rank</th>
                      <th className="text-left p-3">Address</th>
                      <th className="text-right p-3">Txs</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaderboard.map((entry) => (
                      <tr
                        key={entry.rank}
                        className={`border-t border-white/5 ${entry.isUser ? "bg-blue-500/10" : ""}`}
                      >
                        <td className="p-3 text-white">
                          {entry.rank === 1 && "🥇"}
                          {entry.rank === 2 && "🥈"}
                          {entry.rank === 3 && "🥉"}
                          {" "}#{entry.rank}
                        </td>
                        <td className="p-3 font-mono text-slate-300">{entry.address}</td>
                        <td className="p-3 text-right text-white">{entry.txs} txs</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between p-4 bg-blue-500/10 rounded-xl mb-4">
                <span className="text-white">Your Rank: #2 {"🥈"}</span>
                <span className="text-blue-400 font-bold">Reward: 50 tokens</span>
              </div>

              <GradientButton variant="green" fullWidth onClick={handleClaimReward}>
                Claim Reward via UGF {"→"}
              </GradientButton>
            </GlassCard>
          </motion.div>

          {/* AI Agent Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <GlassCard glowColor="cyan" hover={false} className="border-cyan-500/30">
              <h2 className="text-xl font-bold text-white mb-2">{"🧠"} AI Agent Wallet</h2>
              <p className="text-slate-400 mb-4">Tell me what to do onchain in plain English</p>

              <textarea
                value={aiPrompt}
                onChange={(e) => {
                  setAiPrompt(e.target.value)
                  setAiResponse(null)
                  setAiDone(false)
                }}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white min-h-[100px] focus:outline-none focus:ring-2 focus:ring-cyan-500 mb-4"
                placeholder="e.g. Send 5 USD to 0x1234... or Mint a certificate for John"
              />

              {/* Example Prompts */}
              <div className="flex flex-wrap gap-2 mb-4">
                {examplePrompts.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => {
                      setAiPrompt(prompt)
                      setAiResponse(null)
                      setAiDone(false)
                    }}
                    className="px-3 py-1.5 bg-white/10 rounded-full text-sm text-slate-300 hover:bg-white/20 transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              <GradientButton
                variant="blue-cyan"
                fullWidth
                onClick={handleAiExecute}
                disabled={!aiPrompt || aiExecuting}
                loading={aiExecuting}
              >
                Execute with AI {"⚡"}
              </GradientButton>

              {/* AI Response */}
              {aiResponse && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4"
                >
                  <p className="text-slate-400 text-sm mb-2">Parsed Action:</p>
                  <pre className="p-4 bg-black/50 rounded-xl text-xs text-cyan-400 overflow-x-auto">
                    {JSON.stringify(aiResponse, null, 2)}
                  </pre>

                  {aiExecuting && (
                    <p className="mt-3 text-slate-400 animate-pulse">
                      Executing via UGF...
                    </p>
                  )}

                  {aiDone && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="mt-3 flex items-center gap-2 text-green-400"
                    >
                      {"✅"} Done!{" "}
                      <a href="#" className="flex items-center gap-1 text-blue-400 hover:underline">
                        View on BaseScan <ExternalLink className="w-3 h-3" />
                      </a>
                    </motion.div>
                  )}
                </motion.div>
              )}
            </GlassCard>
          </motion.div>
        </div>
      </main>
    </PageWrapper>
  )
}
