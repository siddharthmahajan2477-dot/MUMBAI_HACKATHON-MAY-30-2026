import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Checking balances for address:", deployer.address);

  // Check ETH balance
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("ETH Balance:", ethers.formatEther(balance), "ETH");

  // Check Mock USD balance
  const mockUsdAddress = "0x27DC1C167AeF232bb1e21073304B526726a8727e";
  const mockUsdAbi = [
    "function balanceOf(address owner) external view returns (uint256)",
    "function decimals() external view returns (uint8)"
  ];
  const mockUsdContract = new ethers.Contract(mockUsdAddress, mockUsdAbi, deployer);
  try {
    const decimals = await mockUsdContract.decimals();
    const mockUsdBalance = await mockUsdContract.balanceOf(deployer.address);
    console.log("Mock USD Balance:", ethers.formatUnits(mockUsdBalance, decimals), "Mock USD");
  } catch (err) {
    console.error("Failed to query Mock USD balance:", err);
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
