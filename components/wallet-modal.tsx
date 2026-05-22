"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, ExternalLink, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useWallet } from "@/lib/wallet-context";
import { SUPPORTED_WALLETS, isWalletInstalled, WalletConnector } from "@/lib/wallets";
import Image from "next/image";

interface WalletModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function WalletModal({ isOpen, onClose }: WalletModalProps) {
  const { connect, address, isConnecting } = useWallet();
  const [walletsList, setWalletsList] = useState<WalletConnector[]>(SUPPORTED_WALLETS);

  // Detect wallet installations in the client browser
  useEffect(() => {
    if (typeof window === "undefined") return;
    const updated = SUPPORTED_WALLETS.map((wallet) => ({
      ...wallet,
      installed: isWalletInstalled(wallet)
    }));
    setWalletsList(updated);
  }, [isOpen]);

  const handleWalletSelect = async (wallet: WalletConnector) => {
    if (!wallet.installed && wallet.id !== "walletconnect") {
      window.open(wallet.installUrl, "_blank");
      return;
    }
    await connect(wallet.id);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Blur Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-md"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", duration: 0.5 }}
            className="relative w-full max-w-md bg-zinc-950/80 border border-white/10 backdrop-blur-2xl rounded-3xl p-6 shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden"
          >
            {/* Ambient Background Glow */}
            <div className="absolute -top-24 -left-24 w-48 h-48 bg-violet-600/20 rounded-full blur-[80px] pointer-events-none" />
            <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-cyan-600/20 rounded-full blur-[80px] pointer-events-none" />

            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
              <div>
                <h3 className="text-xl font-bold text-white tracking-wide">
                  Connect Wallet
                </h3>
                <p className="text-xs text-zinc-400 mt-1">
                  Choose your preferred wallet to explore GaslessX
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/15 transition-all text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Wallet Options List */}
            <div className="flex flex-col gap-3 max-h-[350px] overflow-y-auto pr-1">
              {walletsList.map((wallet) => {
                const showInstall = !wallet.installed && wallet.id !== "walletconnect";

                return (
                  <motion.button
                    key={wallet.id}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => handleWalletSelect(wallet)}
                    className="group relative flex items-center justify-between p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 transition-all text-left"
                  >
                    {/* Wallet Details */}
                    <div className="flex items-center gap-4">
                      <div className="relative w-10 h-10 rounded-xl bg-white/5 p-2 flex items-center justify-center border border-white/5 overflow-hidden">
                        <img
                          src={wallet.logo}
                          alt={wallet.name}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div>
                        <span className="font-semibold text-white group-hover:text-violet-300 transition-colors">
                          {wallet.name}
                        </span>
                        {showInstall ? (
                          <p className="text-xs text-amber-400 flex items-center gap-1 mt-0.5">
                            Extension not found <ExternalLink className="w-3 h-3" />
                          </p>
                        ) : (
                          <p className="text-xs text-emerald-400 mt-0.5">
                            Detected & Ready
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Arrow / Install Prompt */}
                    <div className="flex items-center gap-2">
                      {showInstall ? (
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/20">
                          Install
                        </span>
                      ) : (
                        <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:translate-x-1 transition-all group-hover:text-white" />
                      )}
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Footer Notice */}
            <div className="mt-6 text-center text-xs text-zinc-500">
              By connecting your wallet, you agree to GaslessX Terms and UGF multi-chain remote transactions pipeline.
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
