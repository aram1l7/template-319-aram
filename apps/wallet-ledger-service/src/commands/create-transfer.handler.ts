import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { WalletTransactionResult } from '../../../../libs/wallet-contracts/src/wallet-contracts.js';
import { WalletWriteService } from '../wallet/wallet-write.service.js';
import { CreateTransferCommand } from './create-transfer.command.js';

@CommandHandler(CreateTransferCommand)
export class CreateTransferHandler implements ICommandHandler<CreateTransferCommand> {
  constructor(private readonly walletWriteService: WalletWriteService) {}

  execute(command: CreateTransferCommand): Promise<WalletTransactionResult> {
    return this.walletWriteService.transfer(
      command.fromAccountId,
      command.toAccountId,
      command.amount,
    );
  }
}
