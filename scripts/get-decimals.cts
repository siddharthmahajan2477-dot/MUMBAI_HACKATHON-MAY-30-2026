import { ethers } from "ethers";

async function main() {
  const provider = new ethers.JsonRpcProvider("https://base-sepolia-rpc.publicnode.com");
  const tokenAddress = "0x27DC1C167AeF232bb1e21073304B526726a8727e";
  const abi = [
    "function symbol() external view returns (string)",
    "function decimals() external view returns (uint8)",
    "function balanceOf(address) external view returns (uint256)"
  ];
  const contract = new ethers.Contract(tokenAddress, abi, provider);

  try {
    const symbol = await contract.symbol();
    const decimals = await contract.decimals();
    console.log("Token:", symbol, "Decimals:", decimals);
  } catch (err) {
    console.error("Query failed with provider:", err);
  }
}

main();
