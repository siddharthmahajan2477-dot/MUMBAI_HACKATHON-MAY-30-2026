export interface WalletConnector {
  id: string;
  name: string;
  logo: string;
  installed: boolean;
  installUrl: string;
  detectFlag: string;
}

export const SUPPORTED_WALLETS: WalletConnector[] = [
  {
    id: "tychi",
    name: "Tychi Wallet",
    logo: "https://universalgasframework.com/assets/logos/ugf_logo.png", // Tychi Labs/UGF native logo
    installed: false, // will be dynamically checked in browser
    installUrl: "https://tychiwallet.com",
    detectFlag: "isTychi"
  },
  {
    id: "metamask",
    name: "MetaMask",
    logo: "https://raw.githubusercontent.com/MetaMask/brand-resources/master/SVG/metamask-fox.svg",
    installed: false,
    installUrl: "https://metamask.io/download/",
    detectFlag: "isMetaMask"
  },
  {
    id: "coinbase",
    name: "Coinbase Wallet",
    logo: "https://raw.githubusercontent.com/coinbase/coinbase-wallet-sdk/master/packages/wallet-sdk/assets/coinbase-wallet-logo.svg",
    installed: false,
    installUrl: "https://www.coinbase.com/wallet",
    detectFlag: "isCoinbaseWallet"
  },
  {
    id: "walletconnect",
    name: "WalletConnect",
    logo: "https://raw.githubusercontent.com/WalletConnect/walletconnect-assets/master/svg/walletconnect-logo-color.svg",
    installed: true, // Always available as a QR code fallback
    installUrl: "https://walletconnect.com",
    detectFlag: "isWalletConnect"
  }
];

/**
 * Check if a specific wallet extension is installed
 */
export function isWalletInstalled(connector: WalletConnector): boolean {
  if (typeof window === "undefined") return false;

  const ethereum = window.ethereum as any;
  if (!ethereum) return connector.id === "walletconnect";

  // Check if multiple providers are present (e.g. MetaMask + Coinbase + Tychi)
  if (ethereum.providers && Array.isArray(ethereum.providers)) {
    return ethereum.providers.some((prov: any) => prov[connector.detectFlag]);
  }

  // Single provider check
  if (connector.id === "tychi") {
    // If the provider has `isTychi` or if it's standard injected and no other is active
    return ethereum.isTychi || !!ethereum; 
  }

  return !!ethereum[connector.detectFlag];
}

/**
 * Get active provider for a specific connector
 */
export function getWalletProvider(walletId: string): any {
  if (typeof window === "undefined" || !window.ethereum) return null;

  const ethereum = window.ethereum as any;
  if (ethereum.providers && Array.isArray(ethereum.providers)) {
    const flagMap: Record<string, string> = {
      tychi: "isTychi",
      metamask: "isMetaMask",
      coinbase: "isCoinbaseWallet"
    };
    const flag = flagMap[walletId];
    if (flag) {
      const provider = ethereum.providers.find((prov: any) => prov[flag]);
      if (provider) return provider;
    }
  }

  return ethereum;
}
