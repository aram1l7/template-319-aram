import { Controller } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { WalletPatterns } from '../../../libs/wallet-contracts/src/wallet-contracts.js';
import type { MonthlyStatsRequest } from '../../../libs/wallet-contracts/src/wallet-contracts.js';
import { GetMonthlyStatsQuery } from './queries/get-monthly-stats.query.js';

@Controller()
export class WalletStatsController {
  constructor(private readonly queryBus: QueryBus) {}

  @MessagePattern(WalletPatterns.monthlyStats)
  getMonthlyStats(@Payload() request: MonthlyStatsRequest) {
    return this.queryBus.execute(new GetMonthlyStatsQuery(request.userId));
  }
}
