export const WALLET_LEDGER = 'WALLET_LEDGER';
export const WALLET_STATS = 'WALLET_STATS';

export const WalletPatterns = {
  getUser: 'wallet.user.get',
  deposit: 'wallet.deposit.create',
  withdraw: 'wallet.withdraw.create',
  transfer: 'wallet.transfer.create',
  monthlyStats: 'wallet.monthly-stats.get',
} as const;

export type TransactionStatus = 'HELD' | 'COMPLETED' | 'FAILED';

export interface WalletTransaction {
  id: number;
  amount: number;
  createdAt: Date | string;
  status: TransactionStatus;
  accountFromId: number | null;
  accountToId: number | null;
  parentId: number | null;
}

export interface WalletAccount {
  id: number;
  currency: string;
  balance: number;
  available: number;
  transactions: Array<Pick<WalletTransaction, 'amount' | 'createdAt'>>;
}

export interface WalletUser {
  id: number;
  name: string;
  accounts: WalletAccount[];
}

export interface MonthlyStat {
  month: string;
  income: number;
  expense: number;
  count: number;
}

export interface WalletTransactionResult {
  id: number;
  amount: number;
  createdAt: Date | string;
  status: TransactionStatus;
}

export interface UserNameRequest {
  name: string;
}

export interface AccountAmountRequest {
  accountId: number;
  amount: number;
}

export interface TransferRequest {
  fromAccountId: number;
  toAccountId: number;
  amount: number;
}

export interface MonthlyStatsRequest {
  userId: number;
}

export interface WalletServiceError {
  code: 'BAD_REQUEST' | 'NOT_FOUND';
  message: string;
}
