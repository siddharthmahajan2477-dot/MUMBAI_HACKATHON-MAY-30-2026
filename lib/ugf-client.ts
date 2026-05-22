import { ethers } from "ethers";
import { UGFClient, QuoteResponse } from "@tychilabs/ugf-testnet-js";

export const ugfClient = new UGFClient();

export interface UGFExecutionState {
  status: "idle" | "quoting" | "settling" | "executing" | "confirming" | "success" | "failure";
  message: string;
}

/**
 * UGF Remote Transaction Pipeline Wrapper
 */
export const UGF = {
  /**
   * 1. Get Quote
   * Authenticates the user EIP-191 style and requests a sponsored execution quote
   */
  async getQuote(
    signer: ethers.Signer,
    contractAddress: string,
    data: string,
    value: bigint = 0n
  ): Promise<QuoteResponse> {
    const payerAddress = await signer.getAddress();
    console.log("[UGF Step 1/4] getQuote — payer address:", payerAddress);
    console.log("[UGF Step 1/4] Target contract:", contractAddress);

    // UGF EIP-191 Signer Authentication
    console.log("[UGF Step 1/4] Authenticating signer via EIP-191 login...");
    try {
      await ugfClient.auth.login(signer);
      console.log("[UGF Step 1/4] ✅ Auth login succeeded.");
    } catch (authErr: any) {
      console.error("[UGF Step 1/4] ❌ Auth login FAILED:", authErr?.message);
      throw authErr;
    }

    // Fetch Quote from the Gateway
    console.log("[UGF Step 1/4] Requesting sponsored quote from gateway...");
    let quote: QuoteResponse;
    try {
      quote = await ugfClient.quote.get({
        payer_address: payerAddress,
        tx_object: JSON.stringify({
          from: payerAddress,
          to: contractAddress,
          data: data,
          value: value.toString(),
        }),
      });
      console.log("[UGF Step 1/4] ✅ Quote received. Digest:", quote.digest);
      console.log("[UGF Step 1/4] Payment amount:", quote.payment_amount, "| To:", quote.payment_to);
    } catch (quoteErr: any) {
      console.error("[UGF Step 1/4] ❌ Quote request FAILED:", quoteErr?.message);
      throw quoteErr;
    }

    return quote;
  },

  /**
   * 2. Settle Quote
   * Requests ERC-3009 Mock USD authorization signature to pay gas costs
   */
  async settle(quote: QuoteResponse, signer: ethers.Signer): Promise<void> {
    console.log("[UGF Step 2/4] settle — Signing ERC-3009 TransferWithAuthorization for Mock USD gas payment...");
    console.log("[UGF Step 2/4] Payment amount:", quote.payment_amount, "| Digest:", quote.digest);
    try {
      await ugfClient.payment.x402.execute({ quote, signer });
      console.log("[UGF Step 2/4] ✅ Mock USD gas fee settled (ERC-3009 signature submitted).");
    } catch (settleErr: any) {
      console.error("[UGF Step 2/4] ❌ Settlement FAILED:", settleErr?.message);
      console.error("[UGF Step 2/4] This often means insufficient Mock USD balance or wrong network.");
      throw settleErr;
    }
  },

  /**
   * 3. Execute Quote
   * Sponsors the transaction gas and executes the remote contract action
   */
  async execute(
    quote: QuoteResponse,
    signer: ethers.Signer,
    contractAddress: string,
    data: string,
    value: bigint = 0n
  ): Promise<string> {
    console.log("[UGF Step 3/4] execute — requesting gas sponsorship from relayer...");
    console.log("[UGF Step 3/4] Digest:", quote.digest);
    let userTxHash: string;
    try {
      const result = await ugfClient.chains.evm.sponsorAndExecute(
        quote.digest,
        signer,
        async () => ({
          to: contractAddress,
          data: data,
          value: value,
        })
      );
      userTxHash = result.userTxHash;
      console.log("[UGF Step 3/4] ✅ Transaction executed on-chain. Tx Hash:", userTxHash);
    } catch (execErr: any) {
      console.error("[UGF Step 3/4] ❌ sponsorAndExecute FAILED:", execErr?.message);
      console.error("[UGF Step 3/4] This can mean: relayer rejected, no sponsored ETH, or wrong signer.");
      throw execErr;
    }
    return userTxHash;
  },

  /**
   * 4. Confirm Transaction
   * Resolves the transaction receipt on the Base Sepolia network
   */
  async confirm(
    txHash: string,
    provider: ethers.Provider
  ): Promise<ethers.TransactionReceipt> {
    console.log("[UGF Step 4/4] confirm — polling for receipt on Base Sepolia...");
    console.log("[UGF Step 4/4] Tx Hash:", txHash);
    
    let receipt = await provider.getTransactionReceipt(txHash);
    if (!receipt) {
      let retries = 10;
      while (retries > 0 && !receipt) {
        console.log(`[UGF Step 4/4] Receipt not yet available. Retrying... (${10 - retries + 1}/10)`);
        await new Promise((resolve) => setTimeout(resolve, 2000));
        receipt = await provider.getTransactionReceipt(txHash);
        retries--;
      }
    }

    if (!receipt) {
      console.error("[UGF Step 4/4] ❌ Receipt polling timed out after 10 retries.");
      throw new Error("UGF Confirmation Timeout: Transaction receipt could not be resolved.");
    }

    const status = receipt.status === 1 ? "✅ SUCCESS" : "❌ REVERTED";
    console.log(`[UGF Step 4/4] ${status} — confirmed in block ${receipt.blockNumber}. Gas used: ${receipt.gasUsed}`);
    return receipt;
  }
};
