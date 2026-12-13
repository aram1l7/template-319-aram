import type { WalletTransactionResult } from '../../../libs/wallet-contracts/src/wallet-contracts.js';
import type { WalletMutationResultType } from './wallet.types.js';

export function toWalletMutationResult(
  result: WalletTransactionResult,
): WalletMutationResultType {
  return {
    ...result,
    createdAt:
      result.createdAt instanceof Date
        ? result.createdAt
        : new Date(result.createdAt),
  };
}
