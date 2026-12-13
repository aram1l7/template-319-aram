export class CreateTransferCommand {
  constructor(
    readonly fromAccountId: number,
    readonly toAccountId: number,
    readonly amount: number,
  ) {}
}
