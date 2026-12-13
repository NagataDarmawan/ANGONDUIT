export type IpoTrackingStatus =
  | 'DIPANTAU'
  | 'MASA_PENAWARAN'
  | 'SUDAH_PESAN'
  | 'MENDAPAT_PENJATAHAN'
  | 'TIDAK_MENDAPAT'
  | 'LISTING'
  | 'SELESAI';

export interface IpoTrackerWithMetrics {
  id: string;
  userId: string;
  platformId: string | null;
  convertedAssetId: string | null;
  companyName: string;
  ticker: string;
  offerPrice: number;
  finalPrice: number | null;
  offerStartDate: Date | null;
  offerEndDate: Date | null;
  listingDate: Date | null;
  status: IpoTrackingStatus;
  orderedLots: number;
  allottedLots: number;
  allottedShares: number;
  orderedAmount: number;
  realizedAmount: number;
  listingPrice: number | null;
  soldPrice: number | null;
  soldFee: number;
  potentialValue: number | null;
  potentialPnl: number | null;
  realizedPnl: number | null;
  isConverted: boolean;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}