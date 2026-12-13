import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../src/prisma/prisma.service.js';
import {
  WalletAccount,
  WalletTransaction,
  WalletUser,
} from '../../../../libs/wallet-contracts/src/wallet-contracts.js';
import { calculateAccountAmounts } from '../../../../libs/wallet-contracts/src/wallet-calculations.js';
import { BalanceCacheService } from './balance-cache.service.js';

@Injectable()
export class WalletReadService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly balanceCache: BalanceCacheService,
  ) {}

  async getUser(name: string): Promise<WalletUser | null> {
    const user = await this.prisma.user.findFirst({
      where: { name },
      include: {
        accounts: {
          include: { incoming: true, outgoing: true },
        },
      },
    });
    if (!user) {
      return null;
    }

    const accounts: WalletAccount[] = user.accounts.map((account) => {
      const transactions = this.toWalletTransactions([
        ...account.incoming,
        ...account.outgoing,
      ]);
      const amounts = this.getAmounts(account.id, transactions);
      return {
        id: account.id,
        currency: account.currency.trim(),
        ...amounts,
        transactions: transactions.map(({ amount, createdAt }) => ({
          amount,
          createdAt,
        })),
      };
    });

    return { id: user.id, name: user.name, accounts };
  }

  async getAccountAmounts(accountId: number): Promise<{
    currency: string;
    balance: number;
    available: number;
  } | null> {
    const account = await this.prisma.account.findUnique({
      where: { id: accountId },
      include: { incoming: true, outgoing: true },
    });
    if (!account) {
      return null;
    }
    return {
      currency: account.currency.trim(),
      ...this.getAmounts(
        account.id,
        this.toWalletTransactions([...account.incoming, ...account.outgoing]),
      ),
    };
  }

  private getAmounts(
    accountId: number,
    transactions: WalletTransaction[],
  ): { balance: number; available: number } {
    const cached = this.balanceCache.get(accountId);
    if (cached) {
      return cached;
    }
    const calculated = calculateAccountAmounts(accountId, transactions);
    this.balanceCache.set(accountId, calculated);
    return calculated;
  }

  private toWalletTransactions(
    transactions: WalletTransaction[],
  ): WalletTransaction[] {
    const unique = new Map(
      transactions.map((transaction) => [transaction.id, transaction]),
    );
    return [...unique.values()]
      .map((transaction) => ({
        ...transaction,
        createdAt:
          transaction.createdAt instanceof Date
            ? transaction.createdAt
            : new Date(transaction.createdAt),
      }))
      .sort(
        (first, second) =>
          first.createdAt.getTime() - second.createdAt.getTime(),
      );
  }
}
