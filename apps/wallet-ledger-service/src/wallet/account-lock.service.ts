import { Injectable } from '@nestjs/common';

@Injectable()
export class AccountLockService {
  private readonly locks = new Map<number, Promise<void>>();

  async runExclusive<T>(
    accountIds: number[],
    operation: () => Promise<T>,
  ): Promise<T> {
    const releases: Array<() => void> = [];
    for (const accountId of [...new Set(accountIds)].sort((a, b) => a - b)) {
      const previous = this.locks.get(accountId) ?? Promise.resolve();
      let release!: () => void;
      const current = new Promise<void>((resolve) => {
        release = resolve;
      });
      this.locks.set(accountId, current);
      await previous;
      releases.push(() => {
        release();
        if (this.locks.get(accountId) === current) {
          this.locks.delete(accountId);
        }
      });
    }

    try {
      return await operation();
    } finally {
      for (const release of releases.reverse()) {
        release();
      }
    }
  }
}
