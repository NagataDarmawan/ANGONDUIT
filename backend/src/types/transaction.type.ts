export type TransactionType =
  | 'BELI'
  | 'JUAL'
  | 'DIVIDEN'
  | 'DEPOSIT'
  | 'PENARIKAN'
  | 'PENYESUAIAN';

interface TransactionRecord {
  id: string;
  userId: string;
  assetId: string;
  platformId: string;
  type: TransactionType;
  date: Date;
  units: number;
  price: number;
  fee: number;
  totalAmount: number;
  realizedPnl: number | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}