import { ethers, BrowserProvider, JsonRpcProvider } from "ethers";

const BASE_SEPOLIA_RPC = "https://sepolia.base.org";
const BASE_SEPOLIA_CHAIN_ID = 84532;

/**
 * Get a read-only provider connected to Base Sepolia.
 * Used for fetching NFTs, balances, and other read calls without needing wallet.
 * This is safe to call at any time — no wallet required.
 */
export function getReadOnlyProvider(): JsonRpcProvider {
  return new JsonRpcProvider(BASE_SEPOLIA_RPC, BASE_SEPOLIA_CHAIN_ID);
}

/**
 * Get the BrowserProvider from window.ethereum (MetaMask).
 * Used when we need to prompt the user for a transaction signature.
 */
export function getBrowserProvider(): BrowserProvider {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("MetaMask is not installed or window.ethereum is unavailable.");
  }
  return new BrowserProvider(window.ethereum as ethers.Eip1193Provider);
}

/**
 * Get a Signer from the connected MetaMask wallet.
 * This is the user's signing key — use only for write operations.
 */
export async function getConnectedSigner(): Promise<ethers.JsonRpcSigner> {
  const provider = getBrowserProvider();
  const signer = await provider.getSigner();
  return signer;
}
