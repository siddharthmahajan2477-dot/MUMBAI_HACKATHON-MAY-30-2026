"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";
import { ethers } from "ethers";
import { toast } from "sonner";
import { getWalletProvider, SUPPORTED_WALLETS } from "./wallets";
import {
  CONTRACT_ADDRESSES,
  GaslessXCertificateABI,
  GaslessXBadgeABI,
  GaslessXTicketABI,
} from "./contract-artifacts";
import type { WalletTransaction, WalletStore } from "./types";

// ── Constants ─────────────────────────────────────────────────────────────────
const BASE_SEPOLIA_CHAIN_ID = 84532;
const BASE_SEPOLIA_CHAIN_ID_HEX = "0x14a34";
export const MOCK_USD_ADDRESS = "0x27DC1C167AeF232bb1e21073304B526726a8727e";

const MOCK_USD_ABI = [
  "function balanceOf(address) external view returns (uint256)",
  "function decimals() external view returns (uint8)",
];

const BALANCE_OF_ABI = ["function balanceOf(address) external view returns (uint256)"];

// ── localStorage helpers ───────────────────────────────────────────────────────
function storageKey(addr: string): string {
  return `gaslessx_${addr.toLowerCase()}`;
}

function loadStore(addr: string): WalletStore {
  if (typeof window === "undefined") return emptyStore();
  try {
    const raw = localStorage.getItem(storageKey(addr));
    if (raw) return JSON.parse(raw) as WalletStore;
  } catch {
    // corrupt data — reset
  }
  return emptyStore();
}

function saveStore(addr: string, store: WalletStore): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(storageKey(addr), JSON.stringify(store));
  } catch {
    console.warn("Failed to persist wallet store");
  }
}

function emptyStore(): WalletStore {
  return { transactions: [], nftsOwned: 0, totalSpent: "0" };
}

/** Derive two uppercase initials from wallet address (chars after 0x) */
export function deriveInitials(address: string): string {
  return address.slice(2, 4).toUpperCase();
}

// ── Dev-mode diagnostic log ────────────────────────────────────────────────────
if (process.env.NODE_ENV === "development" && typeof window !== "undefined") {
  console.log("[GaslessX Dev] Mock USD contract:", MOCK_USD_ADDRESS);
  console.log("[GaslessX Dev] Mock USD ABI signatures: balanceOf(address), decimals()");
  console.log(
    "[GaslessX Dev] Try these on BaseScan Sepolia:",
    `https://sepolia.basescan.org/address/${MOCK_USD_ADDRESS}#readContract`
  );
}

// ── Context type ───────────────────────────────────────────────────────────────
interface WalletContextType {
  // wallet basics (kept for backward-compat with existing pages)
  address: string | null;
  provider: ethers.BrowserProvider | null;
  signer: ethers.Signer | null;
  isConnecting: boolean;
  error: string | null;
  chainId: number | null;
  connectedWalletId: string | null;

  // live data
  mockUsdBalance: string;
  isFetchingMockUsd: boolean;
  nftsOwned: number;
  transactions: WalletTransaction[];
  isLoading: boolean;

  // actions
  connect: (walletId: string) => Promise<void>;
  disconnect: () => void;
  switchToBaseSepolia: () => Promise<void>;
  refreshAll: () => Promise<void>;
  appendTransaction: (tx: WalletTransaction) => void;

  // legacy compat
  refetchMockUsd: () => Promise<void>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

// ── Provider ───────────────────────────────────────────────────────────────────
export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);
  const [signer, setSigner] = useState<ethers.Signer | null>(null);
  const [isConnecting, setIsConnecting] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [connectedWalletId, setConnectedWalletId] = useState<string | null>(null);

  const [mockUsdBalance, setMockUsdBalance] = useState<string>("0.00");
  const [isFetchingMockUsd, setIsFetchingMockUsd] = useState<boolean>(false);
  const [nftsOwned, setNftsOwned] = useState<number>(0);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const activeProviderRef = useRef<{ request: (args: { method: string; params?: unknown[] }) => Promise<unknown>; on?: (event: string, cb: (...args: unknown[]) => void) => void; removeListener?: (event: string, cb: (...args: unknown[]) => void) => void } | null>(null);
  const currentAddressRef = useRef<string | null>(null);

  // ── refreshAll ───────────────────────────────────────────────────────────────
  const refreshAll = useCallback(async () => {
    const addr = currentAddressRef.current;
    const prov = provider;
    if (!addr || !prov) return;

    setIsLoading(true);
    setIsFetchingMockUsd(true);

    try {
      // 1. Mock USD balance
      const mockUsdContract = new ethers.Contract(MOCK_USD_ADDRESS, MOCK_USD_ABI, prov);
      const rawBal: bigint = await mockUsdContract.balanceOf(addr);
      const formatted = ethers.formatUnits(rawBal, 6);
      setMockUsdBalance(Number(formatted).toFixed(2));
    } catch (err) {
      console.warn("Mock USD balance fetch failed:", err);
      setMockUsdBalance("0.00");
    } finally {
      setIsFetchingMockUsd(false);
    }

    try {
      // Since contracts might not be deployed on the current network, calculate NFTs owned 
      // dynamically from the local transaction history (count successful mint/claim txs with nftType).
      const store = loadStore(addr);
      const mintedCount = store.transactions.filter(
        (tx: WalletTransaction) => tx.status === "success" && tx.nftType
      ).length;
      
      setNftsOwned(mintedCount);
      store.nftsOwned = mintedCount;
      saveStore(addr, store);
    } catch (err) {
      console.warn("NFT balance calculation failed:", err);
    }

    setIsLoading(false);
  }, [provider]);

  // Keep ref in sync so refreshAll always sees the current address
  useEffect(() => {
    currentAddressRef.current = address;
  }, [address]);

  // ── appendTransaction ────────────────────────────────────────────────────────
  const appendTransaction = useCallback(
    (tx: WalletTransaction) => {
      const addr = currentAddressRef.current;
      if (!addr) return;

      setTransactions((prev) => {
        const updated = [tx, ...prev];
        const store = loadStore(addr);
        store.transactions = updated;

        // Update totalSpent: sum amount fields that are parseable numbers
        const total = updated
          .filter((t) => t.status === "success")
          .reduce((acc, t) => acc + (parseFloat(t.amount) || 0), 0);
        store.totalSpent = total.toFixed(4);

        saveStore(addr, store);
        return updated;
      });

      // Refresh balances after any successful tx
      if (tx.status === "success") {
        refreshAll();
      }
    },
    [refreshAll]
  );

  // ── Load wallet store from localStorage on connect ───────────────────────────
  const loadWalletStore = useCallback((addr: string) => {
    const store = loadStore(addr);
    setTransactions(store.transactions);
    setNftsOwned(store.nftsOwned);
  }, []);

  // ── switchToBaseSepolia ──────────────────────────────────────────────────────
  const switchToBaseSepolia = async () => {
    const rawProvider = activeProviderRef.current;
    if (!rawProvider) throw new Error("No active provider found");

    try {
      await rawProvider.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: BASE_SEPOLIA_CHAIN_ID_HEX }],
      });
    } catch (switchError: unknown) {
      const err = switchError as { code?: number };
      if (err.code === 4902) {
        await rawProvider.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: BASE_SEPOLIA_CHAIN_ID_HEX,
              chainName: "Base Sepolia Testnet",
              rpcUrls: ["https://sepolia.base.org"],
              nativeCurrency: { name: "ETH", symbol: "ETH", decimals: 18 },
              blockExplorerUrls: ["https://sepolia.basescan.org"],
            },
          ],
        });
      } else {
        throw switchError;
      }
    }
  };

  // ── Event handlers ───────────────────────────────────────────────────────────
  const handleAccountsChanged = useCallback(
    async (accounts: unknown[]) => {
      const accs = accounts as string[];
      if (accs.length > 0) {
        const newAddr = accs[0];
        setAddress(newAddr);
        currentAddressRef.current = newAddr;
        loadWalletStore(newAddr);

        if (activeProviderRef.current) {
          try {
            const bp = new ethers.BrowserProvider(activeProviderRef.current as ethers.Eip1193Provider);
            console.log("[GaslessX] Account changed → locking signer to:", newAddr);
            const newSigner = await bp.getSigner(newAddr); // Explicitly lock to active address
            console.log("[GaslessX] Signer address confirmed:", await newSigner.getAddress());
            setSigner(newSigner);
            setProvider(bp);
          } catch (err) {
            console.error("Failed to get signer on account change:", err);
          }
        }
        await refreshAll();
      } else {
        setAddress(null);
        currentAddressRef.current = null;
        setSigner(null);
        setConnectedWalletId(null);
        setTransactions([]);
        setNftsOwned(0);
        setMockUsdBalance("0.00");
        localStorage.removeItem("connectedWalletId");
      }
    },
    [loadWalletStore, refreshAll]
  );

  const handleChainChanged = (chainIdHex: unknown) => {
    setChainId(parseInt(chainIdHex as string, 16));
    window.location.reload();
  };

  const removeListeners = useCallback(() => {
    const raw = activeProviderRef.current;
    if (raw?.removeListener) {
      try {
        raw.removeListener("accountsChanged", handleAccountsChanged as (...args: unknown[]) => void);
        raw.removeListener("chainChanged", handleChainChanged as (...args: unknown[]) => void);
      } catch {
        // ignore
      }
    }
  }, [handleAccountsChanged]);

  const setupListeners = useCallback(
    (rawProvider: typeof activeProviderRef.current) => {
      removeListeners();
      activeProviderRef.current = rawProvider;
      if (rawProvider?.on) {
        rawProvider.on("accountsChanged", handleAccountsChanged as (...args: unknown[]) => void);
        rawProvider.on("chainChanged", handleChainChanged as (...args: unknown[]) => void);
      }
    },
    [removeListeners, handleAccountsChanged]
  );

  // ── connect ──────────────────────────────────────────────────────────────────
  const connect = useCallback(
    async (walletId: string) => {
      const rawProvider = getWalletProvider(walletId);
      if (!rawProvider && walletId !== "walletconnect") {
        const wallet = SUPPORTED_WALLETS.find((w) => w.id === walletId);
        toast.error(`${wallet?.name || "Wallet"} not found`, {
          description: `Please install ${wallet?.name || "the wallet extension"} to proceed.`,
        });
        return;
      }

      try {
        setIsConnecting(true);
        setError(null);

        if (walletId === "walletconnect") {
          toast.info("WalletConnect Selected", {
            description: "Initiating secure pairing flow...",
          });
          const fallbackProvider = window.ethereum;
          if (!fallbackProvider) throw new Error("No WalletConnect or injected wallet found.");
        }

        setupListeners(rawProvider as typeof activeProviderRef.current);
        const browserProvider = new ethers.BrowserProvider(rawProvider as ethers.Eip1193Provider);
        setProvider(browserProvider);

        const accounts = (await rawProvider!.request({ method: "eth_requestAccounts" })) as string[];

        if (accounts.length > 0) {
          const addr = accounts[0];
          setAddress(addr);
          currentAddressRef.current = addr;

          const newSigner = await browserProvider.getSigner();
          setSigner(newSigner);

          const network = await browserProvider.getNetwork();
          const cid = Number(network.chainId);
          setChainId(cid);

          setConnectedWalletId(walletId);
          localStorage.setItem("connectedWalletId", walletId);

          if (cid !== BASE_SEPOLIA_CHAIN_ID) {
            await switchToBaseSepolia();
          }

          // Load persisted history, then refresh live data
          loadWalletStore(addr);
          await refreshAll();

          const walletMeta = SUPPORTED_WALLETS.find((w) => w.id === walletId);
          toast.success("Wallet Connected", {
            description: `Authenticated using ${walletMeta?.name || "Wallet"}.`,
          });
        }
      } catch (err: unknown) {
        const e = err as { code?: string | number; message?: string };
        const isRejected =
          e.code === "ACTION_REJECTED" ||
          e.code === 4001 ||
          e.message?.includes("rejected") ||
          e.message?.includes("User denied");

        if (isRejected) {
          toast.info("Connection Cancelled", {
            description: "Please authorize the connection in your wallet.",
          });
        } else {
          console.error("Connection error:", err);
          setError(e.message || "Failed to connect wallet.");
          toast.error("Connection Failed", {
            description: e.message || "Could not connect to selected wallet.",
          });
        }
      } finally {
        setIsConnecting(false);
      }
    },
    [setupListeners, loadWalletStore, refreshAll]
  );

  // ── disconnect ───────────────────────────────────────────────────────────────
  const disconnect = useCallback(() => {
    removeListeners();
    setAddress(null);
    currentAddressRef.current = null;
    setSigner(null);
    setProvider(null);
    setConnectedWalletId(null);
    setMockUsdBalance("0.00");
    setNftsOwned(0);
    setTransactions([]);
    localStorage.removeItem("connectedWalletId");
    toast.info("Wallet Disconnected", {
      description: "You have disconnected from GaslessX.",
    });
  }, [removeListeners]);

  // ── Auto-refresh on window focus ──────────────────────────────────────────────
  useEffect(() => {
    const onFocus = () => {
      if (currentAddressRef.current) refreshAll();
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [refreshAll]);

  // ── refreshAll whenever provider or address changes ───────────────────────────
  useEffect(() => {
    if (address && provider) {
      refreshAll();
      const interval = setInterval(refreshAll, 15000);
      return () => clearInterval(interval);
    } else {
      setMockUsdBalance("0.00");
    }
  }, [address, provider, refreshAll]);

  // ── Persist wallet reconnection on reload ─────────────────────────────────────
  useEffect(() => {
    const init = async () => {
      if (typeof window === "undefined") return;
      const persistedId = localStorage.getItem("connectedWalletId");
      if (!persistedId) {
        setIsConnecting(false);
        return;
      }
      const rawProvider = getWalletProvider(persistedId);
      if (!rawProvider) {
        localStorage.removeItem("connectedWalletId");
        setIsConnecting(false);
        return;
      }
      try {
        setupListeners(rawProvider as typeof activeProviderRef.current);
        const bp = new ethers.BrowserProvider(rawProvider as ethers.Eip1193Provider);
        setProvider(bp);

        const accounts = await bp.listAccounts();
        if (accounts.length > 0) {
          const addr = accounts[0].address;
          setAddress(addr);
          currentAddressRef.current = addr;

          const newSigner = await bp.getSigner();
          setSigner(newSigner);

          const network = await bp.getNetwork();
          setChainId(Number(network.chainId));
          setConnectedWalletId(persistedId);

          loadWalletStore(addr);
        }
      } catch (err) {
        console.warn("Failed to restore wallet:", err);
        localStorage.removeItem("connectedWalletId");
      } finally {
        setIsConnecting(false);
      }
    };
    init();
    return () => removeListeners();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <WalletContext.Provider
      value={{
        address,
        provider,
        signer,
        isConnecting,
        error,
        chainId,
        connectedWalletId,
        mockUsdBalance,
        isFetchingMockUsd,
        nftsOwned,
        transactions,
        isLoading,
        connect,
        disconnect,
        switchToBaseSepolia,
        refreshAll,
        appendTransaction,
        refetchMockUsd: refreshAll, // legacy compat alias
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error("useWallet must be used within a WalletProvider");
  }
  return context;
}
