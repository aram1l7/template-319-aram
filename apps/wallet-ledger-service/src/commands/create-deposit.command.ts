export class CreateDepositCommand {
  constructor(
    readonly accountId: number,
    readonly amount: number,
  ) {}
}
