import { Injectable } from '@nestjs/common';

export interface AccountAmounts {
  balance: number;
  available: number;
}

@Injectable()
export class BalanceCacheService {
  private readonly ttlMs = 30_000;
  private readonly balances = new Map<
    number,
    { value: AccountAmounts; expiresAt: number }
  >();

  get(accountId: number): AccountAmounts | undefined {
    const entry = this.balances.get(accountId);
    if (!entry || entry.expiresAt <= Date.now()) {
      this.balances.delete(accountId);
      return undefined;
    }
    return entry.value;
  }

  set(accountId: number, value: AccountAmounts): void {
    this.balances.set(accountId, {
      value,
      expiresAt: Date.now() + this.ttlMs,
    });
  }

  invalidate(accountIds: number[]): void {
    for (const accountId of accountIds) {
      this.balances.delete(accountId);
    }
  }
}
