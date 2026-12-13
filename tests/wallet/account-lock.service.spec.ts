import { describe, expect, it } from '@jest/globals';
import { AccountLockService } from '../../apps/wallet-ledger-service/src/wallet/account-lock.service.js';

describe('AccountLockService', () => {
  it('serializes concurrent operations for the same account', async () => {
    const locks = new AccountLockService();
    const order: number[] = [];
    let releaseFirst!: () => void;
    let markFirstStarted!: () => void;
    const firstStarted = new Promise<void>((resolve) => {
      markFirstStarted = resolve;
    });
    const firstGate = new Promise<void>((resolve) => {
      releaseFirst = resolve;
    });

    const first = locks.runExclusive([101], async () => {
      order.push(1);
      markFirstStarted();
      await firstGate;
      order.push(2);
    });
    await firstStarted;
    const second = locks.runExclusive([101], () =>
      Promise.resolve().then(() => order.push(3)),
    );

    releaseFirst();
    await Promise.all([first, second]);
    expect(order).toEqual([1, 2, 3]);
  });
});
