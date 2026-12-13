import { MonthlyStat, WalletTransaction } from './wallet-contracts.js';

export interface UserTransaction extends WalletTransaction {
  accountFromUserId: number | null;
  accountToUserId: number | null;
}

export function roundMoney(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function calculateAccountAmounts(
  accountId: number,
  transactions: WalletTransaction[],
): { balance: number; available: number } {
  let balanceCents = 0;
  let heldOutgoingCents = 0;
  for (const transaction of transactions) {
    const cents = Math.round(transaction.amount * 100);
    if (transaction.status === 'COMPLETED') {
      if (transaction.accountToId === accountId) {
        balanceCents += cents;
      }
      if (transaction.accountFromId === accountId) {
        balanceCents -= cents;
      }
    } else if (
      transaction.status === 'HELD' &&
      transaction.accountFromId === accountId
    ) {
      heldOutgoingCents += cents;
    }
  }

  const balance = roundMoney(balanceCents / 100);
  return {
    balance,
    available: roundMoney(balance - heldOutgoingCents / 100),
  };
}

export function calculateMonthlyStats(
  userId: number,
  transactions: UserTransaction[],
): MonthlyStat[] {
  const byMonth = new Map<
    string,
    { incomeCents: number; expenseCents: number; count: number }
  >();

  for (const transaction of transactions) {
    if (transaction.status !== 'COMPLETED') {
      continue;
    }
    const fromUser = transaction.accountFromUserId === userId;
    const toUser = transaction.accountToUserId === userId;
    if (fromUser === toUser) {
      continue;
    }

    const createdAt =
      transaction.createdAt instanceof Date
        ? transaction.createdAt
        : new Date(transaction.createdAt);
    const month = createdAt.toISOString().slice(0, 7);
    const stat = byMonth.get(month) ?? {
      incomeCents: 0,
      expenseCents: 0,
      count: 0,
    };
    const amountCents = Math.round(transaction.amount * 100);
    if (toUser) {
      stat.incomeCents += amountCents;
    } else {
      stat.expenseCents += amountCents;
    }
    stat.count += 1;
    byMonth.set(month, stat);
  }

  return [...byMonth.entries()]
    .sort(([first], [second]) => first.localeCompare(second))
    .map(([month, stat]) => ({
      month,
      income: roundMoney(stat.incomeCents / 100),
      expense: roundMoney(stat.expenseCents / 100),
      count: stat.count,
    }));
}
