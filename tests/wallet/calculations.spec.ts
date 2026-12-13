import { describe, expect, it } from '@jest/globals';
import {
  calculateAccountAmounts,
  calculateMonthlyStats,
  UserTransaction,
} from '../../libs/wallet-contracts/src/wallet-calculations.js';
import { WalletTransaction } from '../../libs/wallet-contracts/src/wallet-contracts.js';

describe('wallet calculations', () => {
  it('counts completed transactions in balance and active outgoing holds in available', () => {
    const transactions: WalletTransaction[] = [
      {
        id: 1,
        amount: 100.12,
        createdAt: '2026-01-01T00:00:00.000Z',
        status: 'COMPLETED',
        accountFromId: null,
        accountToId: 10,
        parentId: null,
      },
      {
        id: 2,
        amount: 20.01,
        createdAt: '2026-01-02T00:00:00.000Z',
        status: 'COMPLETED',
        accountFromId: 10,
        accountToId: 20,
        parentId: null,
      },
      {
        id: 3,
        amount: 5.05,
        createdAt: '2026-01-03T00:00:00.000Z',
        status: 'HELD',
        accountFromId: 10,
        accountToId: 20,
        parentId: null,
      },
      {
        id: 4,
        amount: 50,
        createdAt: '2026-01-04T00:00:00.000Z',
        status: 'FAILED',
        accountFromId: null,
        accountToId: 10,
        parentId: null,
      },
    ];

    expect(calculateAccountAmounts(10, transactions)).toEqual({
      balance: 80.11,
      available: 75.06,
    });
  });

  it('groups external completed activity by UTC month and excludes own-account transfers', () => {
    const transactions: UserTransaction[] = [
      {
        id: 1,
        amount: 100,
        createdAt: '2026-01-01T10:00:00.000Z',
        status: 'COMPLETED',
        accountFromId: null,
        accountToId: 10,
        parentId: null,
        accountFromUserId: null,
        accountToUserId: 1,
      },
      {
        id: 2,
        amount: 20,
        createdAt: '2026-01-31T23:59:00.000Z',
        status: 'COMPLETED',
        accountFromId: 10,
        accountToId: 20,
        parentId: null,
        accountFromUserId: 1,
        accountToUserId: 2,
      },
      {
        id: 3,
        amount: 50,
        createdAt: '2026-02-01T10:00:00.000Z',
        status: 'COMPLETED',
        accountFromId: 10,
        accountToId: 11,
        parentId: null,
        accountFromUserId: 1,
        accountToUserId: 1,
      },
      {
        id: 4,
        amount: 5,
        createdAt: '2026-02-02T10:00:00.000Z',
        status: 'COMPLETED',
        accountFromId: 30,
        accountToId: 10,
        parentId: null,
        accountFromUserId: 2,
        accountToUserId: 1,
      },
      {
        id: 5,
        amount: 2.5,
        createdAt: '2026-03-01T00:30:00+03:00',
        status: 'COMPLETED',
        accountFromId: 31,
        accountToId: 10,
        parentId: null,
        accountFromUserId: 2,
        accountToUserId: 1,
      },
    ];

    expect(calculateMonthlyStats(1, transactions)).toEqual([
      { month: '2026-01', income: 100, expense: 20, count: 2 },
      { month: '2026-02', income: 7.5, expense: 0, count: 2 },
    ]);
  });
});
