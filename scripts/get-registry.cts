import { UGFClient } from "@tychilabs/ugf-testnet-js";

async function main() {
  const client = new UGFClient();
  try {
    const reg = await client.registry.get();
    const mockUsd = reg.payment_options.find(opt => opt.token === "TYI_MOCK_USD");
    console.log("TYI_MOCK_USD Config:", JSON.stringify(mockUsd, null, 2));
  } catch (err) {
    console.error("Registry fetch failed:", err);
  }
}

main();
