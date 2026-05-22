import { ethers } from "ethers";
import { UGFClient } from "@tychilabs/ugf-testnet-js";

export const ugfClient = new UGFClient();

export async function executeWithUGF(
  contract: ethers.Contract,
  methodName: string,
  args: any[],
  value: bigint = 0n
): Promise<ethers.TransactionReceipt> {
  const signer = contract.runner as ethers.Signer;
  if (!signer) {
    throw new Error("No signer found on contract instance");
  }

  const payerAddress = await signer.getAddress();
  const contractAddress = await contract.getAddress();

  // Encode function data using Ethers v6 interface
  const iface = contract.interface;
  const data = iface.encodeFunctionData(methodName, args);

  // 1. Authenticate - prove wallet ownership to UGF
  console.log("UGF: Authenticating signer...");
  await ugfClient.auth.login(signer);

  // 2. Quote - describe the destination action, receive settlement amount + digest
  console.log("UGF: Getting quote...");
  const quote = await ugfClient.quote.get({
    payer_address: payerAddress,
    tx_object: JSON.stringify({
      from: payerAddress,
      to: contractAddress,
      data: data,
      value: value.toString(),
    }),
  });

  console.log("UGF Quote obtained. Digest:", quote.digest);

  // 3. Settle - authorize TYI transfer via ERC-3009 signature
  console.log("UGF: Settling transaction (authorizing Mock USD)...");
  await ugfClient.payment.x402.execute({ quote, signer });

  // 4. Execute - UGF sponsors ETH at destination, SDK confirms completion
  console.log("UGF: Sponsoring and executing transaction...");
  const { userTxHash } = await ugfClient.chains.evm.sponsorAndExecute(
    quote.digest,
    signer,
    async () => ({
      to: contractAddress,
      data: data,
      value: value,
    })
  );

  console.log("UGF: Execution successful! Tx Hash:", userTxHash);

  const provider = signer.provider;
  if (!provider) {
    return { hash: userTxHash } as unknown as ethers.TransactionReceipt;
  }

  // Retrieve the actual transaction receipt on Base Sepolia
  let receipt = await provider.getTransactionReceipt(userTxHash);
  if (!receipt) {
    // If not mined yet, wait for a block
    console.log("UGF: Waiting for transaction receipt...");
    let retries = 5;
    while (retries > 0 && !receipt) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      receipt = await provider.getTransactionReceipt(userTxHash);
      retries--;
    }
  }

  return receipt || ({ hash: userTxHash } as unknown as ethers.TransactionReceipt);
}
