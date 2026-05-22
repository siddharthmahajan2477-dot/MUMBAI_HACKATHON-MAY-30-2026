import { ethers } from "ethers";

async function main() {
  const provider = new ethers.JsonRpcProvider("https://sepolia.base.org");
  const address = "0x27DC1C167AeF232bb1e21073304B526726a8727e";
  const abi = [
    "function decimals() external view returns (uint8)",
    "function name() external view returns (string)",
    "function symbol() external view returns (string)"
  ];
  const contract = new ethers.Contract(address, abi, provider);
  try {
    const decimals = await contract.decimals();
    const name = await contract.name();
    const symbol = await contract.symbol();
    console.log(`Token: ${name} (${symbol})`);
    console.log(`Decimals: ${decimals}`);
  } catch (err) {
    console.error("Failed to query token details:", err);
  }
}

main();
