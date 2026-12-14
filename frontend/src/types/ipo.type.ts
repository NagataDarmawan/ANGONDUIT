export type IpoTrackingStatus =
	| "DIPANTAU"
	| "SUDAH_PESAN"
	| "MENDAPAT_PENJATAHAN"
	| "TIDAK_MENDAPAT"
	| "SELESAI";

export interface IpoTrackerItem {
	id: string;
	platformId: string | null;
	platform: { id: string; name: string } | null;
	convertedAssetId: string | null;
	convertedAsset: { id: string; ticker: string; name: string } | null;
	companyName: string;
	ticker: string;
	offerPrice: number;
	finalPrice: number | null;
	effectivePrice: number;
	offerStartDate: string | null;
	offerEndDate: string | null;
	listingDate: string | null;
	status: IpoTrackingStatus;
	orderedLots: number;
	allottedLots: number;
	allottedShares: number;
	orderedAmount: number;
	realizedAmount: number;
	refundAmount: number;
	allotmentRatio: number;
	realizedPnl: number | null;
	isConverted: boolean;
	notes: string | null;
}

export interface IpoFormValues {
	platformId: string;
	companyName: string;
	ticker: string;
	offerPrice: string;
	finalPrice: string;
	offerStartDate: string;
	offerEndDate: string;
	listingDate: string;
	status: IpoTrackingStatus;
	orderedLots: string;
	allottedLots: string;
	notes: string;
}

export interface ConvertIpoFormValues {
	categoryId: string;
	platformId: string;
	fee: string;
	transactionDate: string;
	isSold: boolean;
	sellPrice: string;
	sellFee: string;
	sellDate: string;
}