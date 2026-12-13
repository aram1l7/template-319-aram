import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { WalletTransactionResult } from '../../../../libs/wallet-contracts/src/wallet-contracts.js';
import { WalletWriteService } from '../wallet/wallet-write.service.js';
import { CreateWithdrawalCommand } from './create-withdrawal.command.js';

@CommandHandler(CreateWithdrawalCommand)
export class CreateWithdrawalHandler implements ICommandHandler<CreateWithdrawalCommand> {
  constructor(private readonly walletWriteService: WalletWriteService) {}

  execute(command: CreateWithdrawalCommand): Promise<WalletTransactionResult> {
    return this.walletWriteService.withdraw(command.accountId, command.amount);
  }
}
