import { Controller } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { WalletPatterns } from '../../../libs/wallet-contracts/src/wallet-contracts.js';
import type {
  AccountAmountRequest,
  TransferRequest,
  UserNameRequest,
} from '../../../libs/wallet-contracts/src/wallet-contracts.js';
import { CreateDepositCommand } from './commands/create-deposit.command.js';
import { CreateTransferCommand } from './commands/create-transfer.command.js';
import { CreateWithdrawalCommand } from './commands/create-withdrawal.command.js';
import { GetUserQuery } from './queries/get-user.query.js';

@Controller()
export class WalletLedgerController {
  constructor(
    private readonly queryBus: QueryBus,
    private readonly commandBus: CommandBus,
  ) {}

  @MessagePattern(WalletPatterns.getUser)
  getUser(@Payload() request: UserNameRequest) {
    return this.queryBus.execute(new GetUserQuery(request.name));
  }

  @MessagePattern(WalletPatterns.deposit)
  deposit(@Payload() request: AccountAmountRequest) {
    return this.commandBus.execute(
      new CreateDepositCommand(request.accountId, request.amount),
    );
  }

  @MessagePattern(WalletPatterns.withdraw)
  withdraw(@Payload() request: AccountAmountRequest) {
    return this.commandBus.execute(
      new CreateWithdrawalCommand(request.accountId, request.amount),
    );
  }

  @MessagePattern(WalletPatterns.transfer)
  transfer(@Payload() request: TransferRequest) {
    return this.commandBus.execute(
      new CreateTransferCommand(
        request.fromAccountId,
        request.toAccountId,
        request.amount,
      ),
    );
  }
}
