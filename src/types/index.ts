export interface Expense {
  id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
  createdAt: string;
  updatedAt: string;
  isSynced: boolean;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface VoiceInput {
  text: string;
  confidence: number;
  timestamp: string;
}

export interface ParsedExpense {
  amount: number;
  category: string;
  description: string;
  date?: string;
}

export interface SyncStatus {
  lastSync: string;
  pendingCount: number;
  isOnline: boolean;
}

export interface ExportData {
  expenses: Expense[];
  categories: Category[];
  exportDate: string;
  version: string;
}
