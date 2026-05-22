import { cn } from "@/lib/utils"
import { WalletBadge } from "./wallet-badge"
import { User, LogOut, Coins } from "lucide-react"
import Link from "next/link"
import { useWallet } from "@/lib/wallet-context"
import { Button } from "@/components/ui/button"
import { useState } from "react"
import { WalletModal } from "@/components/wallet-modal"

interface NavbarProps {
  className?: string
}

export function Navbar({ className }: NavbarProps) {
  const { address, isConnecting, disconnect, mockUsdBalance, connectedWalletId } = useWallet()
  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <>
      <nav
        className={cn(
          "sticky top-0 z-40 backdrop-blur-xl bg-black/50 border-b border-white/10",
          className
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/dashboard" className="flex items-center gap-2">
              <span className="text-2xl font-bold gradient-text">
                {"\u26A1"} GaslessX
              </span>
            </Link>

            <div className="flex items-center gap-4">
              {address ? (
                <>
                  {/* Mock USD Balance Indicator */}
                  <div className="flex items-center gap-2 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 px-4 py-2 rounded-full text-emerald-400 font-semibold text-sm shadow-[0_0_20px_rgba(16,185,129,0.1)]">
                    <Coins className="w-4 h-4" />
                    <span>{mockUsdBalance} TYI_USD</span>
                  </div>

                  {/* Network Indicator */}
                  <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-violet-500/10 text-violet-300 border border-violet-500/20">
                    <span className="h-1.5 w-1.5 rounded-full bg-violet-400 animate-pulse" />
                    Base Sepolia
                  </span>

                  <WalletBadge address={address} />

                  <button
                    onClick={disconnect}
                    className="p-2 rounded-full bg-white/10 hover:bg-red-500/20 transition-colors"
                    title="Disconnect Wallet"
                  >
                    <LogOut className="w-5 h-5 text-white hover:text-red-400" />
                  </button>
                  <Link
                    href="/profile"
                    className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                  >
                    <User className="w-5 h-5 text-white" />
                  </Link>
                </>
              ) : (
                <Button 
                  onClick={() => setIsModalOpen(true)} 
                  disabled={isConnecting}
                  className="bg-white text-black hover:bg-white/90 font-semibold shadow-[0_0_20px_rgba(255,255,255,0.1)]"
                >
                  {isConnecting ? "Connecting..." : "Connect Wallet"}
                </Button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Modern Wallet Selection Modal */}
      <WalletModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  )
}
