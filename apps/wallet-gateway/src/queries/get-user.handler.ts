import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ClientProxy } from '@nestjs/microservices';
import { catchError, firstValueFrom, timeout } from 'rxjs';
import {
  MonthlyStat,
  MonthlyStatsRequest,
  UserNameRequest,
  WalletPatterns,
  WalletUser,
  WALLET_LEDGER,
  WALLET_STATS,
} from '../../../../libs/wallet-contracts/src/wallet-contracts.js';
import { GetUserQuery } from './get-user.query.js';
import { WalletUserType } from '../wallet.types.js';
import { forwardWalletRpcError } from '../wallet-rpc-error.js';

@QueryHandler(GetUserQuery)
export class GetUserHandler implements IQueryHandler<GetUserQuery> {
  constructor(
    @Inject(WALLET_LEDGER) private readonly ledger: ClientProxy,
    @Inject(WALLET_STATS) private readonly stats: ClientProxy,
  ) {}

  async execute(query: GetUserQuery): Promise<WalletUserType | null> {
    const user = await firstValueFrom(
      this.ledger
        .send<WalletUser | null, UserNameRequest>(WalletPatterns.getUser, {
          name: query.name,
        })
        .pipe(timeout(5000), catchError(forwardWalletRpcError)),
    );
    if (!user) {
      return null;
    }

    const monthlyStats = await firstValueFrom(
      this.stats
        .send<MonthlyStat[], MonthlyStatsRequest>(WalletPatterns.monthlyStats, {
          userId: user.id,
        })
        .pipe(timeout(5000), catchError(forwardWalletRpcError)),
    );

    return {
      name: user.name,
      accounts: user.accounts.map((account) => ({
        ...account,
        transactions: account.transactions.map((transaction) => ({
          ...transaction,
          createdAt:
            transaction.createdAt instanceof Date
              ? transaction.createdAt
              : new Date(transaction.createdAt),
        })),
      })),
      monthlyStats,
    } satisfies WalletUserType;
  }
}
