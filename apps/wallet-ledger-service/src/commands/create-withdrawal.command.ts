export class CreateWithdrawalCommand {
  constructor(
    readonly accountId: number,
    readonly amount: number,
  ) {}
}
