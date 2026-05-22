export type WalletTransaction = {
  hash: string;
  type: 'mint' | 'donate' | 'send' | 'claim';
  description: string;
  amount: string;
  timestamp: number;
  status: 'success' | 'failed';
  tokenId?: string;
  nftType?: string;
};

export type WalletStore = {
  transactions: WalletTransaction[];
  nftsOwned: number;
  totalSpent: string;
};
