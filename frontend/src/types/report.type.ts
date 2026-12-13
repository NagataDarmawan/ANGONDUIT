export interface AllocationSummary {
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
