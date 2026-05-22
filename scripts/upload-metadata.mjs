import "dotenv/config";

const PINATA_JWT = process.env.PINATA_JWT;

if (!PINATA_JWT) {
  console.error("Missing PINATA_JWT in .env");
  process.exit(1);
}

const assets = [
  {
    type: "certificate",
    metadata: {
      name: "Genesis NFT",
      description: "A digital asset acquired on GaslessX.",
      image: "ipfs://bafybeibwzifw52ttjf7bsyjex5akfzqgbhfhex6bsliqkymkb3fhoqhbhm",
      attributes: [{ trait_type: "Edition", value: "Genesis" }]
    }
  },
  {
    type: "badge",
    metadata: {
      name: "Early Adopter Badge",
      description: "A digital asset acquired on GaslessX.",
      image: "ipfs://bafybeibwzifw52ttjf7bsyjex5akfzqgbhfhex6bsliqkymkb3fhoqhbhm",
      attributes: [{ trait_type: "Type", value: "Early Adopter" }]
    }
  },
  {
    type: "ticket",
    metadata: {
      name: "VIP Access Ticket",
      description: "A digital asset acquired on GaslessX.",
      image: "ipfs://bafybeibwzifw52ttjf7bsyjex5akfzqgbhfhex6bsliqkymkb3fhoqhbhm",
      attributes: [{ trait_type: "Access Level", value: "VIP" }]
    }
  }
];

async function uploadJsonToPinata(jsonBody, name) {
  const response = await fetch("https://api.pinata.cloud/pinning/pinJSONToIPFS", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${PINATA_JWT}`,
    },
    body: JSON.stringify({
      pinataOptions: { cidVersion: 1 },
      pinataMetadata: { name },
      pinataContent: jsonBody,
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to upload ${name}: ${await response.text()}`);
  }

  const data = await response.json();
  return data.IpfsHash; // The CID
}

async function main() {
  console.log("Uploading metadata to Pinata IPFS...");
  
  const results = {};

  for (const asset of assets) {
    console.log(`Uploading ${asset.type} metadata...`);
    try {
      const cid = await uploadJsonToPinata(asset.metadata, `GaslessX_${asset.type}_metadata.json`);
      console.log(`✅ ${asset.type}: ipfs://${cid}`);
      results[asset.type] = `ipfs://${cid}`;
    } catch (error) {
      console.error(`❌ Error uploading ${asset.type}:`, error.message);
    }
  }

  console.log("\n--- RESULTING CIDs ---");
  console.log(JSON.stringify(results, null, 2));
}

main();
