import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { MonthlyStat } from '../../../../libs/wallet-contracts/src/wallet-contracts.js';
import { WalletStatsReadService } from '../wallet-stats-read.service.js';
import { GetMonthlyStatsQuery } from './get-monthly-stats.query.js';

@QueryHandler(GetMonthlyStatsQuery)
export class GetMonthlyStatsHandler implements IQueryHandler<GetMonthlyStatsQuery> {
  constructor(
    private readonly walletStatsReadService: WalletStatsReadService,
  ) {}

  execute(query: GetMonthlyStatsQuery): Promise<MonthlyStat[]> {
    return this.walletStatsReadService.getMonthlyStats(query.userId);
  }
}
