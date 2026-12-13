export type AssetCurrency = 'IDR' | 'USD';

export interface AssetWithMetrics {
  id: string;
  userId: string;
  categoryId: string;
  platformId: string;
  ticker: string;
  name: string;
  currency: AssetCurrency;
  totalUnits: number;
  averagePrice: number;
  totalCapital: number;
  currentPrice: number;
  priceUpdatedAt: Date | null;
  realizedPnl: number;
  marketValue: number;
  unrealizedPnl: number;
  marketValueInIdr: number;
  capitalInIdr: number;
  platform: {
    id: string;
    name: string;
    type: string | null;
  };
  category: {
    id: string;
    name: string;
  };
  createdAt: Date;
  updatedAt: Date;
}