interface AllocationSummary {
  name: string;
  valueIdr: number;
  capitalIdr: number;
}

export interface PortfolioSummary {
  usdToIdrRate: number;
  totalCapitalIdr: number;
  totalMarketValueIdr: number;
  totalUnrealizedPnlIdr: number;
  totalRealizedPnlIdr: number;
  totalDividendIdr: number;
  allocationByCategory: AllocationSummary[];
  allocationByPlatform: AllocationSummary[];
}

export interface AssetReportRow {
  ticker: string;
  name: string;
  category: string;
  platform: string;
  currency: string;
  totalUnits: number;
  averagePrice: number;
  currentPrice: number;
  totalCapital: number;
  marketValue: number;
  unrealizedPnl: number;
}

export interface TransactionReportRow {
  date: string;
  type: string;
  ticker: string;
  platform: string;
  units: number;
  price: number;
  fee: number;
  totalAmount: number;
  realizedPnl: number;
  notes: string;
}