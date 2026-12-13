import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ClientProxy } from '@nestjs/microservices';
import { catchError, firstValueFrom, timeout } from 'rxjs';
import {
  TransferRequest,
  WalletPatterns,
  WalletTransactionResult,
  WALLET_LEDGER,
} from '../../../../libs/wallet-contracts/src/wallet-contracts.js';
import { CreateTransferCommand } from './create-transfer.command.js';
import { toWalletMutationResult } from '../wallet-mutation-result.js';
import type { WalletMutationResultType } from '../wallet.types.js';
import { forwardWalletRpcError } from '../wallet-rpc-error.js';

@CommandHandler(CreateTransferCommand)
export class CreateTransferHandler implements ICommandHandler<CreateTransferCommand> {
  constructor(@Inject(WALLET_LEDGER) private readonly ledger: ClientProxy) {}

  async execute(
    command: CreateTransferCommand,
  ): Promise<WalletMutationResultType> {
    const result = await firstValueFrom(
      this.ledger
        .send<WalletTransactionResult, TransferRequest>(
          WalletPatterns.transfer,
          {
            fromAccountId: command.fromAccountId,
            toAccountId: command.toAccountId,
            amount: command.amount,
          },
        )
        .pipe(timeout(5000), catchError(forwardWalletRpcError)),
    );
    return toWalletMutationResult(result);
  }
}
