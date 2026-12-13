export type IpoTrackingStatus =
	| "DIPANTAU"
	| "MASA_PENAWARAN"
	| "SUDAH_PESAN"
	| "MENDAPAT_PENJATAHAN"
	| "TIDAK_MENDAPAT"
	| "LISTING"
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
	offerStartDate: string | null;
	offerEndDate: string | null;
	listingDate: string | null;
	status: IpoTrackingStatus;
	orderedLots: number;
	allottedLots: number;
	orderedAmount: number;
	realizedAmount: number;
	listingPrice: number | null;
	soldPrice: number | null;
	soldFee: number;
	allottedShares: number;
	potentialValue: number | null;
	potentialPnl: number | null;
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
	listingPrice: string;
	soldPrice: string;
	soldFee: string;
	notes: string;
}

export interface ConvertIpoFormValues {
	categoryId: string;
	platformId: string;
	fee: string;
	transactionDate: string;
}
