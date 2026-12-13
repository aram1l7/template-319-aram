import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ClientProxy } from '@nestjs/microservices';
import { catchError, firstValueFrom, timeout } from 'rxjs';
import {
  AccountAmountRequest,
  WalletPatterns,
  WalletTransactionResult,
  WALLET_LEDGER,
} from '../../../../libs/wallet-contracts/src/wallet-contracts.js';
import { CreateWithdrawalCommand } from './create-withdrawal.command.js';
import { toWalletMutationResult } from '../wallet-mutation-result.js';
import type { WalletMutationResultType } from '../wallet.types.js';
import { forwardWalletRpcError } from '../wallet-rpc-error.js';

@CommandHandler(CreateWithdrawalCommand)
export class CreateWithdrawalHandler implements ICommandHandler<CreateWithdrawalCommand> {
  constructor(@Inject(WALLET_LEDGER) private readonly ledger: ClientProxy) {}

  async execute(
    command: CreateWithdrawalCommand,
  ): Promise<WalletMutationResultType> {
    const result = await firstValueFrom(
      this.ledger
        .send<WalletTransactionResult, AccountAmountRequest>(
          WalletPatterns.withdraw,
          { accountId: command.accountId, amount: command.amount },
        )
        .pipe(timeout(5000), catchError(forwardWalletRpcError)),
    );
    return toWalletMutationResult(result);
  }
}
