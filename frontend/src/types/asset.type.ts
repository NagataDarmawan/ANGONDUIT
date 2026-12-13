export type AssetCurrency = "IDR" | "USD";

export type TransactionActionType =
	| "BELI"
	| "JUAL"
	| "DIVIDEN"
	| "DEPOSIT"
	| "PENARIKAN"
	| "PENYESUAIAN";

interface AssetRelationRef {
	id: string;
	name: string;
	type?: string | null;
}

export interface AssetItem {
	id: string;
	categoryId: string;
	platformId: string;
	ticker: string;
	name: string;
	currency: AssetCurrency;
	totalUnits: number;
	averagePrice: number;
	totalCapital: number;
	currentPrice: number;
	priceUpdatedAt?: string | null;
	realizedPnl: number;
	marketValue: number;
	unrealizedPnl: number;
	marketValueInIdr: number;
	capitalInIdr: number;
	platform?: AssetRelationRef;
	category?: AssetRelationRef;
	categoryCode: string;
	categoryName: string;
	platformName: string;
}

export interface AssetFormValues {
	ticker: string;
	name: string;
	categoryId: string;
	platformId: string;
	currency: AssetCurrency;
	currentPrice: string;
	initialUnits?: string;
	initialPrice?: string;
	initialFee?: string;
}

interface AssetDetailTransaction {
	id: string;
	type: TransactionActionType;
	date: string;
	units: number;
	price: number;
	fee: number;
	totalAmount: number;
	realizedPnl: number | null;
	notes: string | null;
}

export interface AssetDetail extends AssetItem {
	transactions: AssetDetailTransaction[];
}

export interface AssetWithValuation extends AssetItem {
	investedValueInBase: number;
	marketValueInBase: number;
	unrealizedPnlInBase: number;
	unrealizedPnlPct: number;
}

export interface PortfolioSummary {
	totalMarketValue: number;
	totalInvestedValue: number;
	totalUnrealizedPnl: number;
	totalUnrealizedPnlPct: number;
	assetCount: number;
}
