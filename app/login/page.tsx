"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { useRouter } from "next/navigation"
import { PageWrapper, GlassCard, GradientButton, StatusBadge } from "@/components/gasless"
import { Loader2 } from "lucide-react"
import { useWallet } from "@/lib/wallet-context"
import { claimDevMockUSD } from "@/lib/contracts"
import { toast } from "sonner"

export default function LoginPage() {
  const router = useRouter()
  const {
    address,
    chainId,
    mockUsdBalance,
    isConnecting,
    connect,
    signer,
    refreshAll,
  } = useWallet()

  const [isClaiming, setIsClaiming] = useState(false)

  // Auto-redirect once wallet is connected
  useEffect(() => {
    if (address && chainId === 84532) {
      router.push("/dashboard")
    }
  }, [address, chainId, router])

  const handleConnect = async () => {
    await connect("metamask")
  }

  const showFaucetButton = address && parseFloat(mockUsdBalance) < 10

  const handleGetFunds = async () => {
    if (!signer) return
    setIsClaiming(true)
    try {
      await claimDevMockUSD(signer)
      await refreshAll()
      toast.success("Mock USD claimed! 🎉 Entering dashboard...")
      router.push("/dashboard")
    } catch (err: unknown) {
      const e = err as { message?: string }
      toast.error("Auto-claim failed", {
        description: (
          <span>
            Visit{" "}
            <a
              href="https://universalgasframework.com/faucets"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 underline"
              onClick={(ev) => ev.stopPropagation()}
            >
              UGF Faucet
            </a>{" "}
            or{" "}
            <a
              href="https://alchemy.com/faucets/base-sepolia"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 underline"
              onClick={(ev) => ev.stopPropagation()}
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

  const isOnCorrectChain = chainId === 84532
  const isReady = !!address && isOnCorrectChain

  return (
    <PageWrapper>
      <div className="min-h-screen flex items-center justify-center px-4">
        {/* Background glow */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div
            className="w-[600px] h-[600px] rounded-full opacity-30"
            style={{
              background:
                "radial-gradient(circle, rgba(59,130,246,0.4) 0%, rgba(139,92,246,0.2) 40%, transparent 70%)",
            }}
          />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md relative z-10"
        >
          <GlassCard
            glowColor="blue"
            hover={false}
            className="shadow-[0_0_60px_rgba(59,130,246,0.2)]"
          >
            {/* Logo */}
            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold mb-2">
                <span className="bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
                  {"⚡"} GaslessX
                </span>
              </h1>
              <h2 className="text-2xl font-bold text-white mb-2">Connect Your Wallet</h2>
              <p className="text-slate-400">Access the gasless Web3 experience</p>
            </div>

            {/* Connect Button or Status */}
            {!address ? (
              <GradientButton
                fullWidth
                size="lg"
                onClick={handleConnect}
                loading={isConnecting}
                className="mb-6"
              >
                {isConnecting ? (
                  <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Connecting...</>
                ) : (
                  <><span className="text-2xl mr-2">{"🦊"}</span> Connect with MetaMask</>
                )}
              </GradientButton>
            ) : (
              <motion.div
                className="space-y-3 mb-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                {/* Wallet Address */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                  className="flex items-center justify-between p-3 bg-white/5 rounded-xl"
                >
                  <span className="text-slate-400">Wallet</span>
                  <StatusBadge status="success">
                    {address.slice(0, 6)}...{address.slice(-4)}
                  </StatusBadge>
                </motion.div>

                {/* Network Status */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="flex items-center justify-between p-3 bg-white/5 rounded-xl"
                >
                  <span className="text-slate-400">Network</span>
                  <StatusBadge status={isOnCorrectChain ? "success" : "pending"}>
                    {isOnCorrectChain ? "Base Sepolia" : "Switching..."}
                  </StatusBadge>
                </motion.div>

                {/* Mock USD Balance */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 }}
                  className="flex items-center justify-between p-3 bg-white/5 rounded-xl"
                >
                  <span className="text-slate-400">Mock USD</span>
                  <StatusBadge status={parseFloat(mockUsdBalance) > 0 ? "success" : "pending"}>
                    ${mockUsdBalance} Mock USD
                  </StatusBadge>
                </motion.div>
              </motion.div>
            )}

            {/* Enter Dashboard */}
            {isReady && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="space-y-3"
              >
                <GradientButton
                  fullWidth
                  size="lg"
                  onClick={() => router.push("/dashboard")}
                >
                  Enter Dashboard {"→"}
                </GradientButton>

                {/* Faucet button — shown only when balance < 10 */}
                {showFaucetButton && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <GradientButton
                      fullWidth
                      size="sm"
                      variant="blue-cyan"
                      onClick={handleGetFunds}
                      loading={isClaiming}
                      disabled={isClaiming}
                    >
                      {isClaiming ? (
                        <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Claiming funds...</>
                      ) : (
                        "⛽ Get test funds (Mock USD)"
                      )}
                    </GradientButton>
                  </motion.div>
                )}
              </motion.div>
            )}

            <p className="text-slate-500 text-xs text-center mt-4">
              Powered by Universal Gas Framework · Base Sepolia
            </p>
          </GlassCard>
        </motion.div>
      </div>
    </PageWrapper>
  )
}
