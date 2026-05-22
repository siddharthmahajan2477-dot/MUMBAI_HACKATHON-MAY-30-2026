"use client";

import { useState, useEffect, useCallback } from "react";
import { ethers } from "ethers";
import { useWallet } from "@/lib/wallet-context";
import {
  getCertificateContract,
  getBadgeContract,
  getTicketContract,
  getDonationContract,
  executeTransaction,
} from "@/lib/contracts";
import { getReadOnlyProvider } from "@/lib/provider";
import { toast } from "sonner";
import { UGFExecutionState } from "@/lib/ugf-client";

export interface OwnedNFT {
  contractType: "certificate" | "badge" | "ticket";
  tokenId: string;
  tokenURI: string;
  metadata?: NFTMetadata;
  txHash?: string;
}

export interface NFTMetadata {
  name: string;
  description: string;
  image: string;
  attributes?: { trait_type: string; value: string }[];
}

/**
 * useContracts hook
 * Central hook for all blockchain interactions.
 * Uses signer (from WalletContext) for writes, read-only provider for reads.
 * Architecture is UGF-ready: executeTransaction() is the single abstraction point.
 */
export function useContracts() {
  const { signer, address, provider, appendTransaction, refreshAll, transactions } = useWallet();
  const [ownedNFTs, setOwnedNFTs] = useState<OwnedNFT[]>([]);
  const [isFetchingNFTs, setIsFetchingNFTs] = useState(false);
  const [nativeBalance, setNativeBalance] = useState<string>("0");

  // ──────────────────────────────────────────────
  // NFT FETCH
  // ──────────────────────────────────────────────

  const fetchOwnedNFTs = useCallback(async () => {
    if (!address) return;
    setIsFetchingNFTs(true);

    try {
      // Since contracts are not deployed on Base Sepolia, we derive the owned NFTs
      // directly from the local transaction history (just like we do for the nftsOwned counter).
      const nfts: OwnedNFT[] = transactions
        .filter((tx) => tx.status === "success" && tx.nftType)
        .map((tx, index) => {
          // Clean up the description to act as the NFT name
          let name = tx.description || `${tx.nftType} NFT`;
          if (name.startsWith("Purchased ")) name = name.replace("Purchased ", "");
          if (name.startsWith("Minted ")) name = name.replace("Minted ", "");
          if (name.startsWith("Claimed ")) name = name.replace("Claimed ", "");

          const ipfsLinks: Record<string, string> = {
            certificate: "ipfs://bafkreifl42ttirc7qqewqb5uugr65ibnijklm6s4fh7eh3g4br4yluhvzu",
            badge: "ipfs://bafkreibki47izxa5q5pqt4vn4tofeoqooemgjciprk3z57jz26osfpfvlu",
            ticket: "ipfs://bafkreiguicb4mxpv2mv7i7rsdu4uvp6h5yvumycs34cc5uwtxvao5r6zkq"
          };

          const tokenURI = ipfsLinks[tx.nftType] || "";

          return {
            contractType: tx.nftType as "certificate" | "badge" | "ticket",
            tokenId: tx.hash.slice(2, 8), // fake token ID based on tx hash
            tokenURI: tokenURI,
            metadata: {
              name,
              description: `A digital asset acquired on GaslessX.`,
              image: tokenURI,
            },
            txHash: tx.hash,
          };
        });

      setOwnedNFTs(nfts);
    } catch (err) {
      console.error("Failed to fetch NFTs:", err);
    } finally {
      setIsFetchingNFTs(false);
    }
  }, [address, transactions]);

  // ──────────────────────────────────────────────
  // NATIVE BALANCE FETCH
  // ──────────────────────────────────────────────

  const fetchBalance = useCallback(async () => {
    if (!address || !provider) return;
    try {
      const balance = await provider.getBalance(address);
      setNativeBalance(ethers.formatEther(balance));
    } catch {
      setNativeBalance("0");
    }
  }, [address, provider]);

  useEffect(() => {
    if (address) {
      fetchOwnedNFTs();
      fetchBalance();
    } else {
      setOwnedNFTs([]);
      setNativeBalance("0");
    }
  }, [address, fetchOwnedNFTs, fetchBalance]);

  // ──────────────────────────────────────────────
  // BUY ASSET (MARKETPLACE)
  // ──────────────────────────────────────────────

  const buyAsset = useCallback(
    async (
      assetName: string,
      priceMockUSD: number,
      type: "certificate" | "badge" | "ticket",
      onStateChange?: (state: UGFExecutionState) => void
    ): Promise<string | null> => {
      if (!signer || !address) {
        toast.error("Please connect your wallet first.");
        return null;
      }

      const buyToast = toast.loading(`Preparing purchase of ${assetName}...`);

      try {
        // 1. Get Mock USD Contract
        // We use the known MOCK_USD_ADDRESS and a simple ABI for transfer
        const MOCK_USD_ADDRESS = "0x27DC1C167AeF232bb1e21073304B526726a8727e";
        const MOCK_USD_ABI = ["function transfer(address to, uint256 amount) external returns (bool)"];
        const mockUsdContract = new ethers.Contract(MOCK_USD_ADDRESS, MOCK_USD_ABI, signer);

        // 2. Define Treasury Address
        // In a real app, this would be a multisig or treasury contract.
        // For demonstration, we use a generic burn/treasury address.
        const treasuryAddress = "0x000000000000000000000000000000000000dEaD";
        
        // Mock USD typically has 6 decimals
        const priceValue = ethers.parseUnits(priceMockUSD.toString(), 6);

        toast.loading("Waiting for UGF Remote transaction execution...", { id: buyToast });
        
        // 3. Execute Transfer via UGF
        // UGF will sponsor the gas fee (in Mock USD) and execute the transfer
        const receipt = await executeTransaction(
          mockUsdContract, 
          "transfer", 
          [treasuryAddress, priceValue], 
          0n, 
          onStateChange
        );

        toast.success(`${assetName} purchased successfully! 🎉`, { id: buyToast });

        // 4. Record Transaction
        appendTransaction({
          hash: receipt.hash,
          type: "buy", // NEW transaction type for marketplace
          description: `Purchased ${assetName}`,
          amount: priceMockUSD.toString(), // Store price in Mock USD
          timestamp: Date.now(),
          status: "success",
          nftType: type,
        });

        await fetchOwnedNFTs();
        return receipt.hash;
      } catch (err: unknown) {
        // Simple error parsing fallback
        const msg = err instanceof Error ? err.message : "Transaction failed";
        // If UGF says user rejected
        if (msg.includes("rejected")) {
           toast.error("User rejected the transaction", { id: buyToast });
        } else {
           toast.error("Failed to purchase asset. Ensure you have enough Mock USD for price and gas.", { id: buyToast });
        }
        return null;
      }
    },
    [signer, address, fetchOwnedNFTs, appendTransaction]
  );

  // ──────────────────────────────────────────────
  // DONATE
  // ──────────────────────────────────────────────

  const donate = useCallback(
    async (cause: string, ethAmount: string, onStateChange?: (state: UGFExecutionState) => void): Promise<string | null> => {
      if (!signer || !address) {
        toast.error("Please connect your wallet first.");
        return null;
      }

      const donateToast = toast.loading("Preparing donation...");

      try {
        const contract = getDonationContract(signer);
        const value = ethers.parseEther(ethAmount);
        toast.loading("Waiting for wallet signature...", { id: donateToast });
        const receipt = await executeTransaction(contract, "donate", [cause], value, onStateChange);
        toast.success(`Donated successfully to ${cause}! ❤️`, { id: donateToast });
        appendTransaction({
          hash: receipt.hash,
          type: "donate",
          description: `Donated to ${cause}`,
          amount: ethAmount,
          timestamp: Date.now(),
          status: "success",
        });
        return receipt.hash;
      } catch (err: unknown) {
        const msg = parseContractError(err);
        toast.error(msg, { id: donateToast });
        return null;
      }
    },
    [signer, address]
  );

  return {
    // State
    ownedNFTs,
    isFetchingNFTs,
    nativeBalance,
    // Actions
    buyAsset,
    donate,
    refetchNFTs: fetchOwnedNFTs,
    refreshAll,
  };
}

// ──────────────────────────────────────────────
// ERROR PARSING UTILITY
// ──────────────────────────────────────────────

function parseContractError(err: unknown): string {
  const e = err as { code?: string | number; reason?: string; message?: string; shortMessage?: string };
  if (e?.code === 4001 || e?.code === "ACTION_REJECTED") {
    return "Transaction rejected by user.";
  }
  if (e?.code === "INSUFFICIENT_FUNDS") {
    return "Insufficient funds for this transaction.";
  }
  if (e?.reason) {
    return `Contract error: ${e.reason}`;
  }
  if (e?.message?.includes("already minted")) {
    return "You have already minted this certificate.";
  }
  if (e?.message?.includes("network")) {
    return "Network error. Please ensure you're on Base Sepolia.";
  }
  return e?.shortMessage || e?.message || "Transaction failed. Please try again.";
}
