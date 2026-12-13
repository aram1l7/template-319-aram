import { Injectable } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { TransactionStatus } from '../../../../src/generated/prisma/client.js';
import { PrismaService } from '../../../../src/prisma/prisma.service.js';
import { WalletTransactionResult } from '../../../../libs/wallet-contracts/src/wallet-contracts.js';
import { AccountLockService } from './account-lock.service.js';
import { BalanceCacheService } from './balance-cache.service.js';
import { WalletReadService } from './wallet-read.service.js';
import { roundMoney } from '../../../../libs/wallet-contracts/src/wallet-calculations.js';

@Injectable()
export class WalletWriteService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly accountLocks: AccountLockService,
    private readonly balanceCache: BalanceCacheService,
    private readonly walletReadService: WalletReadService,
  ) {}

  deposit(accountId: number, amount: number): Promise<WalletTransactionResult> {
    this.validateAmount(amount);
    return this.accountLocks.runExclusive([accountId], async () => {
      await this.requireAccount(accountId);
      const transaction = await this.prisma.transaction.create({
        data: {
          accountToId: accountId,
          amount: roundMoney(amount),
          status: TransactionStatus.COMPLETED,
          createdAt: new Date(),
        },
      });
      this.balanceCache.invalidate([accountId]);
      return transaction;
    });
  }

  withdraw(
    accountId: number,
    amount: number,
  ): Promise<WalletTransactionResult> {
    this.validateAmount(amount);
    return this.accountLocks.runExclusive([accountId], async () => {
      await this.requireAccount(accountId);
      const amounts = await this.walletReadService.getAccountAmounts(accountId);
      if (!amounts || amounts.available < amount) {
        throw new RpcException({
          code: 'BAD_REQUEST',
          message: 'Insufficient funds',
        });
      }
      const transaction = await this.prisma.transaction.create({
        data: {
          accountFromId: accountId,
          amount: roundMoney(amount),
          status: TransactionStatus.COMPLETED,
          createdAt: new Date(),
        },
      });
      this.balanceCache.invalidate([accountId]);
      return transaction;
    });
  }

  transfer(
    fromAccountId: number,
    toAccountId: number,
    amount: number,
  ): Promise<WalletTransactionResult> {
    this.validateAmount(amount);
    if (fromAccountId === toAccountId) {
      throw new RpcException({
        code: 'BAD_REQUEST',
        message: 'Source and destination accounts must differ',
      });
    }
    return this.accountLocks.runExclusive(
      [fromAccountId, toAccountId],
      async () => {
        const [fromAccount, toAccount] = await Promise.all([
          this.requireAccount(fromAccountId),
          this.requireAccount(toAccountId),
        ]);
        if (fromAccount.currency.trim() !== toAccount.currency.trim()) {
          throw new RpcException({
            code: 'BAD_REQUEST',
            message: 'Transfers require accounts with the same currency',
          });
        }
        const amounts =
          await this.walletReadService.getAccountAmounts(fromAccountId);
        if (!amounts || amounts.available < amount) {
          throw new RpcException({
            code: 'BAD_REQUEST',
            message: 'Insufficient funds',
          });
        }
        const transaction = await this.prisma.transaction.create({
          data: {
            accountFromId: fromAccountId,
            accountToId: toAccountId,
            amount: roundMoney(amount),
            status: TransactionStatus.COMPLETED,
            createdAt: new Date(),
          },
        });
        this.balanceCache.invalidate([fromAccountId, toAccountId]);
        return transaction;
      },
    );
  }

  private validateAmount(amount: number): void {
    if (
      !Number.isFinite(amount) ||
      amount <= 0 ||
      roundMoney(amount) !== amount
    ) {
      throw new RpcException({
        code: 'BAD_REQUEST',
        message:
          'Amount must be positive and have no more than two decimal places',
      });
    }
  }

  private async requireAccount(
    accountId: number,
  ): Promise<{ currency: string }> {
    const account = await this.prisma.account.findUnique({
      where: { id: accountId },
      select: { currency: true },
    });
    if (!account) {
      throw new RpcException({
        code: 'NOT_FOUND',
        message: `Account ${accountId} was not found`,
      });
    }
    return account;
  }
}
