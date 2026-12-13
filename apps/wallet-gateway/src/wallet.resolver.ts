import { Args, Float, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateDepositCommand } from './commands/create-deposit.command.js';
import { CreateTransferCommand } from './commands/create-transfer.command.js';
import { CreateWithdrawalCommand } from './commands/create-withdrawal.command.js';
import { GetUserQuery } from './queries/get-user.query.js';
import { WalletMutationResultType, WalletUserType } from './wallet.types.js';

@Resolver(() => WalletUserType)
export class WalletResolver {
  constructor(
    private readonly queryBus: QueryBus,
    private readonly commandBus: CommandBus,
  ) {}

  @Query(() => WalletUserType, { nullable: true })
  user(@Args('name') name: string): Promise<WalletUserType | null> {
    return this.queryBus.execute(new GetUserQuery(name));
  }

  @Mutation(() => WalletMutationResultType)
  deposit(
    @Args('accountId', { type: () => Int }) accountId: number,
    @Args('amount', { type: () => Float }) amount: number,
  ): Promise<WalletMutationResultType> {
    return this.commandBus.execute(new CreateDepositCommand(accountId, amount));
  }

  @Mutation(() => WalletMutationResultType)
  withdraw(
    @Args('accountId', { type: () => Int }) accountId: number,
    @Args('amount', { type: () => Float }) amount: number,
  ): Promise<WalletMutationResultType> {
    return this.commandBus.execute(
      new CreateWithdrawalCommand(accountId, amount),
    );
  }

  @Mutation(() => WalletMutationResultType)
  transfer(
    @Args('fromAccountId', { type: () => Int }) fromAccountId: number,
    @Args('toAccountId', { type: () => Int }) toAccountId: number,
    @Args('amount', { type: () => Float }) amount: number,
  ): Promise<WalletMutationResultType> {
    return this.commandBus.execute(
      new CreateTransferCommand(fromAccountId, toAccountId, amount),
    );
  }
}
