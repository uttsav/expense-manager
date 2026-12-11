import Dexie, { Table } from 'dexie';

import { Expense } from '../../shared/models/expense.model';

export interface OfflineCacheEntry {
  key: string;
  value: unknown;
}

export class ExpenseDatabase extends Dexie {
  offlineCache!: Table<OfflineCacheEntry, string>;
  expenses!: Table<Expense, string>;

  constructor() {
    super('FamilyExpenseManager');

    this.version(1).stores({
      expenses: 'id, familyId, userId, expenseDate, syncStatus, updatedAt',
    });

    this.version(2).stores({
      expenses: 'id, familyId, userId, categoryId, paymentMethodId, expenseDate, syncStatus, updatedAt, deletedAt',
    });

    this.version(3).stores({ offlineCache: 'key' });
  }
}

export const expenseDb = new ExpenseDatabase();
