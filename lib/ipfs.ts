import { PinataSDK } from "pinata-web3";

const pinata = new PinataSDK({
  pinataJwt: process.env.NEXT_PUBLIC_PINATA_JWT || process.env.PINATA_JWT,
  pinataGateway: process.env.NEXT_PUBLIC_PINATA_GATEWAY || process.env.PINATA_GATEWAY || "gateway.pinata.cloud"
});

export async function uploadMetadata(metadata: {
  name: string;
  description: string;
  image: string;
  attributes: Array<{ trait_type: string; value: string }>;
}) {
  try {
    const upload = await pinata.upload.json(metadata);
    return `ipfs://${upload.IpfsHash}`;
  } catch (error) {
    console.error("IPFS upload failed:", error);
    throw error;
  }
}

export async function uploadImage(file: File) {
  try {
    const upload = await pinata.upload.file(file);
    return `ipfs://${upload.IpfsHash}`;
  } catch (error) {
    console.error("Image upload failed:", error);
    throw error;
  }
}
