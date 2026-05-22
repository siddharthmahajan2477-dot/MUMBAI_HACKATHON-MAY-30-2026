import { ethers } from "ethers";
import {
  CONTRACT_ADDRESSES,
  GaslessXCertificateABI,
  GaslessXBadgeABI,
  GaslessXTicketABI,
  DonationABI,
} from "./contract-artifacts";
import { MOCK_USD_ADDRESS } from "./wallet-context";

import { UGF, UGFExecutionState } from "./ugf-client";

// ── Dev-mode Mock USD diagnostics ──────────────────────────────────────────────
const MOCK_USD_DEV_ABI = [
  "function balanceOf(address owner) external view returns (uint256)",
  "function mint(address to, uint256 amount) external",
  "function drip(address to) external",
  "function transfer(address to, uint256 amount) external returns (bool)",
];

if (process.env.NODE_ENV === "development" && typeof window !== "undefined") {
  console.log("[GaslessX Dev] Mock USD address:", MOCK_USD_ADDRESS);
  console.log("[GaslessX Dev] ABI sigs: balanceOf(address), mint(address,uint256), drip(address)");
  console.log(
    "[GaslessX Dev] Call directly on BaseScan:",
    `https://sepolia.basescan.org/address/${MOCK_USD_ADDRESS}#writeContract`
  );
}

/**
 * UGF-Ready Execution Pipeline
 * Automatically routes transactions gaslessly through the Universal Gas Framework (UGF) 4-step lifecycle.
 * Feeds transaction status updates back to the UI, and falls back to standard execution if needed.
 */
export async function executeTransaction(
  contract: ethers.Contract,
  methodName: string,
  args: any[],
  value: bigint = 0n,
  onStateChange?: (state: UGFExecutionState) => void
) {
  const signer = contract.runner as ethers.Signer;
  if (!signer) {
    throw new Error("No signer found on contract instance");
  }

  const provider = signer.provider;
  if (!provider) {
    throw new Error("No provider attached to signer");
  }

  // Encode function call using Interface v6
  const iface = contract.interface;
  const data = iface.encodeFunctionData(methodName, args);
  const contractAddress = await contract.getAddress();

  try {
    console.log(`UGF: Executing transaction via Universal Gas Framework: ${methodName}...`);

    // Step 1: Quoting
    onStateChange?.({ status: "quoting", message: "Authenticating and generating gas quote..." });
    const quote = await UGF.getQuote(signer, contractAddress, data, value);

    // Step 2: Settling
    onStateChange?.({ status: "settling", message: "Authorizing Mock USD gas payment..." });
    await UGF.settle(quote, signer);

    // Step 3: Executing
    onStateChange?.({ status: "executing", message: "Sponsoring transaction gas and executing on-chain..." });
    const txHash = await UGF.execute(quote, signer, contractAddress, data, value);

    // Step 4: Confirming
    onStateChange?.({ status: "confirming", message: "Confirming transaction finality on Base Sepolia..." });
    const receipt = await UGF.confirm(txHash, provider);

    onStateChange?.({ status: "success", message: "Transaction completed successfully!" });
    return receipt;
  } catch (error: any) {
    console.error("[GaslessX] ❌ UGF execution FAILED — entering fallback.");
    console.error("[GaslessX] UGF error code:", error?.code);
    console.error("[GaslessX] UGF error message:", error?.message);
    console.warn("UGF execution failed, falling back to standard wallet execution:", error);
    onStateChange?.({ status: "failure", message: "UGF failed. Falling back to standard execution..." });

    // Clean Fallback: Standard execution where user pays gas in ETH
    // NOTE: This will FAIL for safeMint because contracts are onlyOwner.
    // If you see this log, the UGF pipeline must be fixed — fallback is not viable.
    try {
      const tx = await contract[methodName](...args, { value });
      const receipt = await tx.wait();
      
      if (!receipt) {
        throw new Error("Standard transaction receipt was empty.");
      }

      onStateChange?.({ status: "success", message: "Standard execution completed successfully!" });
      return receipt;
    } catch (fallbackError: any) {
      onStateChange?.({ status: "failure", message: fallbackError.message || "Fallback transaction failed." });
      throw fallbackError;
    }
  }
}

/**
 * Get the Certificate Contract Instance
 */
export const getCertificateContract = (providerOrSigner: ethers.Provider | ethers.Signer) => {
  if (!CONTRACT_ADDRESSES.GaslessXCertificate) throw new Error("Certificate contract not deployed");
  return new ethers.Contract(
    CONTRACT_ADDRESSES.GaslessXCertificate,
    GaslessXCertificateABI,
    providerOrSigner
  );
};

/**
 * Get the Badge Contract Instance
 */
export const getBadgeContract = (providerOrSigner: ethers.Provider | ethers.Signer) => {
  if (!CONTRACT_ADDRESSES.GaslessXBadge) throw new Error("Badge contract not deployed");
  return new ethers.Contract(
    CONTRACT_ADDRESSES.GaslessXBadge,
    GaslessXBadgeABI,
    providerOrSigner
  );
};

/**
 * Get the Ticket Contract Instance
 */
export const getTicketContract = (providerOrSigner: ethers.Provider | ethers.Signer) => {
  if (!CONTRACT_ADDRESSES.GaslessXTicket) throw new Error("Ticket contract not deployed");
  return new ethers.Contract(
    CONTRACT_ADDRESSES.GaslessXTicket,
    GaslessXTicketABI,
    providerOrSigner
  );
};

/**
 * Get the Donation Contract Instance
 */
export const getDonationContract = (providerOrSigner: ethers.Provider | ethers.Signer) => {
  if (!CONTRACT_ADDRESSES.Donation) throw new Error("Donation contract not deployed");
  return new ethers.Contract(
    CONTRACT_ADDRESSES.Donation,
    DonationABI,
    providerOrSigner
  );
};

/**
 * Reusable helper to read token URI safely
 */
export const getTokenURI = async (
  contract: ethers.Contract,
  tokenId: bigint | number
): Promise<string | null> => {
  try {
    return await contract.tokenURI(tokenId);
  } catch (error) {
    console.error("Failed to fetch Token URI for ID:", tokenId, error);
    return null;
  }
};

/**
 * claimDevMockUSD
 * Attempts to acquire 1 000 Mock USD for development / testnet use.
 * Strategy (in order):
 *  1. mint(address, 1000 * 10^6) — works if caller has MINTER_ROLE (6 decimals)
 *  2. drip(address)               — faucet-style method, no role required
 *  3. transfer from a known funded dev address if NEXT_PUBLIC_DEV_FUNDER_KEY is set
 * Throws a descriptive error so the UI can surface fallback links.
 */
export async function claimDevMockUSD(
  signer: ethers.Signer
): Promise<ethers.TransactionReceipt | null> {
  const address = await signer.getAddress();
  const mockUsdContract = new ethers.Contract(MOCK_USD_ADDRESS, MOCK_USD_DEV_ABI, signer);

  // ── Strategy 1: mint ──────────────────────────────────────────────────────
  try {
    const amount = ethers.parseUnits("1000", 6); // TYI_MOCK_USD has 6 decimals, NOT 18
    const tx = await mockUsdContract.mint(address, amount);
    const receipt: ethers.TransactionReceipt = await tx.wait();
    return receipt;
  } catch {
    console.warn("claimDevMockUSD: mint() failed, trying drip()...");
  }

  // ── Strategy 2: drip ──────────────────────────────────────────────────────
  try {
    const tx = await mockUsdContract.drip(address);
    const receipt: ethers.TransactionReceipt = await tx.wait();
    return receipt;
  } catch {
    console.warn("claimDevMockUSD: drip() failed, trying dev funder...");
  }

  // ── Strategy 3: dev-funder transfer ───────────────────────────────────────
  const devKey = process.env.NEXT_PUBLIC_DEV_FUNDER_KEY;
  if (devKey) {
    try {
      const provider = signer.provider;
      if (!provider) throw new Error("No provider attached to signer");
      const funderWallet = new ethers.Wallet(devKey, provider);
      const funderContract = new ethers.Contract(MOCK_USD_ADDRESS, MOCK_USD_DEV_ABI, funderWallet);
      const amount = ethers.parseUnits("100", 6); // TYI_MOCK_USD has 6 decimals, NOT 18
      const tx = await funderContract.transfer(address, amount);
      const receipt: ethers.TransactionReceipt = await tx.wait();
      return receipt;
    } catch {
      console.warn("claimDevMockUSD: dev funder transfer also failed");
    }
  }

  throw new Error(
    "Unable to acquire Mock USD automatically. " +
      "Please visit https://universalgasframework.com/faucets or " +
      "https://alchemy.com/faucets/base-sepolia to get test funds manually."
  );
}
