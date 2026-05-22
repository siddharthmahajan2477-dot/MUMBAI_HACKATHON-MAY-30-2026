import { ethers } from "ethers";
import * as dotenv from "dotenv";
dotenv.config();

async function main() {
  const rpc = process.env.BASE_SEPOLIA_RPC || "https://base-sepolia-rpc.publicnode.com";
  console.log("Using RPC:", rpc);
  const provider = new ethers.JsonRpcProvider(rpc);
  
  const mockUsdAddress = "0x27DC1C167AeF232bb1e21073304B526726a8727e";
  console.log("Checking contract code at:", mockUsdAddress);
  
  try {
    const code = await provider.getCode(mockUsdAddress);
    console.log("Contract code length:", code.length);
    if (code === "0x") {
      console.log("❌ No contract deployed at this address!");
    } else {
      console.log("✅ Contract is deployed at this address.");
    }
  } catch (err) {
    console.error("Failed to fetch code:", err.message || err);
  }
}

main().catch(console.error);
