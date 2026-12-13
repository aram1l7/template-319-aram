import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { WalletTransactionResult } from '../../../../libs/wallet-contracts/src/wallet-contracts.js';
import { WalletWriteService } from '../wallet/wallet-write.service.js';
import { CreateDepositCommand } from './create-deposit.command.js';

@CommandHandler(CreateDepositCommand)
export class CreateDepositHandler implements ICommandHandler<CreateDepositCommand> {
  constructor(private readonly walletWriteService: WalletWriteService) {}

  execute(command: CreateDepositCommand): Promise<WalletTransactionResult> {
    return this.walletWriteService.deposit(command.accountId, command.amount);
  }
}
