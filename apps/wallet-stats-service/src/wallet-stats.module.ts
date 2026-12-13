import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { PrismaModule } from '../../../src/prisma/prisma.module.js';
import { GetMonthlyStatsHandler } from './queries/get-monthly-stats.handler.js';
import { WalletStatsController } from './wallet-stats.controller.js';
import { WalletStatsReadService } from './wallet-stats-read.service.js';

@Module({
  imports: [CqrsModule, PrismaModule],
  controllers: [WalletStatsController],
  providers: [GetMonthlyStatsHandler, WalletStatsReadService],
})
export class WalletStatsModule {}
