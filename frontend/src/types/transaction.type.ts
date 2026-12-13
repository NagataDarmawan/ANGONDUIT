import type { AssetCurrency, TransactionActionType } from "@/types/asset.type";

export interface SelectOptionItem {
	id: string;
	name: string;
}

export interface TransactionItem {
	id: string;
	assetId: string;
	platformId: string;
	type: TransactionActionType;
	date: string;
	units: number;
	price: number;
	fee: number;
	totalAmount: number;
	realizedPnl: number | null;
	notes: string | null;
	asset: {
		id: string;
		ticker: string;
		name: string;
		currency: AssetCurrency;
	};
	platform: {
		id: string;
		name: string;
	};
}

export interface OrderTicketSubmitValues {
	assetId: string;
	type: TransactionActionType;
	date: string;
	units: string;
	price: string;
	fee: string;
	notes: string;
}
