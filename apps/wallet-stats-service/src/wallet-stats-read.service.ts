import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../src/prisma/prisma.service.js';
import { MonthlyStat } from '../../../libs/wallet-contracts/src/wallet-contracts.js';
import {
  calculateMonthlyStats,
  UserTransaction,
} from '../../../libs/wallet-contracts/src/wallet-calculations.js';

@Injectable()
export class WalletStatsReadService {
  constructor(private readonly prisma: PrismaService) {}

  async getMonthlyStats(userId: number): Promise<MonthlyStat[]> {
    const transactions = await this.prisma.transaction.findMany({
      where: {
        status: 'COMPLETED',
        OR: [
          { accountFrom: { is: { userId } } },
          { accountTo: { is: { userId } } },
        ],
      },
      include: {
        accountFrom: { select: { userId: true } },
        accountTo: { select: { userId: true } },
      },
    });

    const userTransactions: UserTransaction[] = transactions.map(
      (transaction) => ({
        ...transaction,
        accountFromUserId: transaction.accountFrom?.userId ?? null,
        accountToUserId: transaction.accountTo?.userId ?? null,
      }),
    );
    return calculateMonthlyStats(userId, userTransactions);
  }
}
