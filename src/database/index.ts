import Dexie, { Table } from 'dexie';
import { Expense, Category, SyncStatus } from '../types';

export class ExpenseDatabase extends Dexie {
  expenses!: Table<Expense>;
  categories!: Table<Category>;
  syncStatus!: Table<SyncStatus>;

  constructor() {
    super('ExpenseDatabase');
    this.version(1).stores({
      expenses: 'id, amount, category, date, createdAt, isSynced',
      categories: 'id, name',
      syncStatus: 'id'
    });
  }
}

export const db = new ExpenseDatabase();

// 初始化默認分類
export const initializeDefaultCategories = async () => {
  const defaultCategories = [
    { id: '1', name: '餐飲', icon: '🍽️', color: '#ff7875' },
    { id: '2', name: '交通', icon: '🚗', color: '#40a9ff' },
    { id: '3', name: '購物', icon: '🛍️', color: '#73d13d' },
    { id: '4', name: '娛樂', icon: '🎬', color: '#ffc53d' },
    { id: '5', name: '醫療', icon: '🏥', color: '#ff9c6e' },
    { id: '6', name: '教育', icon: '📚', color: '#b37feb' },
    { id: '7', name: '其他', icon: '📝', color: '#d9d9d9' }
  ];

  const existingCategories = await db.categories.count();
  if (existingCategories === 0) {
    await db.categories.bulkAdd(defaultCategories);
  }

  // 初始化同步狀態
  const syncStatus = await db.syncStatus.get('main');
  if (!syncStatus) {
    await db.syncStatus.add({
      id: 'main',
      lastSync: new Date().toISOString(),
      pendingCount: 0,
      isOnline: navigator.onLine
    });
  }
};
