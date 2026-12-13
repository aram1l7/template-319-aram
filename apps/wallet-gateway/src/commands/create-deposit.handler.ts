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
import { CreateDepositCommand } from './create-deposit.command.js';
import { toWalletMutationResult } from '../wallet-mutation-result.js';
import type { WalletMutationResultType } from '../wallet.types.js';
import { forwardWalletRpcError } from '../wallet-rpc-error.js';

@CommandHandler(CreateDepositCommand)
export class CreateDepositHandler implements ICommandHandler<CreateDepositCommand> {
  constructor(@Inject(WALLET_LEDGER) private readonly ledger: ClientProxy) {}

  async execute(
    command: CreateDepositCommand,
  ): Promise<WalletMutationResultType> {
    const result = await firstValueFrom(
      this.ledger
        .send<WalletTransactionResult, AccountAmountRequest>(
          WalletPatterns.deposit,
          { accountId: command.accountId, amount: command.amount },
        )
        .pipe(timeout(5000), catchError(forwardWalletRpcError)),
    );
    return toWalletMutationResult(result);
  }
}
