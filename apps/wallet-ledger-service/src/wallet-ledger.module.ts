import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { PrismaModule } from '../../../src/prisma/prisma.module.js';
import { CreateDepositHandler } from './commands/create-deposit.handler.js';
import { CreateTransferHandler } from './commands/create-transfer.handler.js';
import { CreateWithdrawalHandler } from './commands/create-withdrawal.handler.js';
import { WalletLedgerController } from './wallet-ledger.controller.js';
import { AccountLockService } from './wallet/account-lock.service.js';
import { BalanceCacheService } from './wallet/balance-cache.service.js';
import { WalletReadService } from './wallet/wallet-read.service.js';
import { WalletWriteService } from './wallet/wallet-write.service.js';
import { GetUserHandler } from './queries/get-user.handler.js';

@Module({
  imports: [CqrsModule, PrismaModule],
  controllers: [WalletLedgerController],
  providers: [
    AccountLockService,
    BalanceCacheService,
    WalletReadService,
    WalletWriteService,
    GetUserHandler,
    CreateDepositHandler,
    CreateWithdrawalHandler,
    CreateTransferHandler,
  ],
})
export class WalletLedgerModule {}
