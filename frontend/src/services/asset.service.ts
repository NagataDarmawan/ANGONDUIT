import { apiClient } from "@/services/api-client";
import type {
	AssetCurrency,
	AssetDetail,
	AssetItem,
	TransactionActionType,
} from "@/types/asset.type";

interface RawAssetTransaction {
	id: string;
	type: TransactionActionType;
	date: string;
	units: number | string;
	price: number | string;
	fee: number | string;
	totalAmount: number | string;
	realizedPnl?: number | string | null;
	notes?: string | null;
}

interface RawBackendAsset {
	id: string;
	categoryId: string;
	platformId: string;
	ticker: string;
	name: string;
	currency: AssetCurrency;
	totalUnits: number | string;
	averagePrice: number | string;
	totalCapital: number | string;
	currentPrice: number | string;
	priceUpdatedAt?: string | null;
	realizedPnl?: number | string;
	marketValue?: number | string;
	unrealizedPnl?: number | string;
	marketValueInIdr?: number | string;
	capitalInIdr?: number | string;
	platform?: { id: string; name: string; type?: string | null };
	category?: { id: string; name: string };
	transactions?: RawAssetTransaction[];
}

export interface CreateAssetInput {
	platformId: string;
	categoryId: string;
	ticker: string;
	name: string;
	currency: AssetCurrency;
	currentPrice?: number;
}

export interface UpdateAssetInput {
	platformId?: string;
	categoryId?: string;
	ticker?: string;
	name?: string;
	currency?: AssetCurrency;
	currentPrice?: number;
}

export interface SyncMarketPricesResult {
	updatedCount: number;
	skippedCount: number;
	failedTickers: string[];
	syncedAt: string;
}

function mapAsset(row: RawBackendAsset): AssetItem {
	const totalUnits = Number(row.totalUnits ?? 0);
	const averagePrice = Number(row.averagePrice ?? 0);
	const totalCapital = Number(row.totalCapital ?? 0);
	const currentPrice = Number(row.currentPrice ?? 0);
	const marketValue =
		row.marketValue !== undefined
			? Number(row.marketValue)
			: totalUnits * currentPrice;
	const unrealizedPnl =
		row.unrealizedPnl !== undefined
			? Number(row.unrealizedPnl)
			: marketValue - totalCapital;

	return {
		id: row.id,
		categoryId: row.categoryId,
		platformId: row.platformId,
		ticker: row.ticker,
		name: row.name,
		currency: row.currency,
		totalUnits,
		averagePrice,
		totalCapital,
		currentPrice,
		priceUpdatedAt: row.priceUpdatedAt ?? null,
		realizedPnl: Number(row.realizedPnl ?? 0),
		marketValue,
		unrealizedPnl,
		marketValueInIdr: Number(row.marketValueInIdr ?? marketValue),
		capitalInIdr: Number(row.capitalInIdr ?? totalCapital),
		platform: row.platform,
		category: row.category,
		categoryCode: row.category?.name ?? row.categoryId,
		categoryName: row.category?.name ?? "-",
		platformName: row.platform?.name ?? "-",
	};
}

async function mutateAssetInDb(
	path: string,
	method: "POST" | "PATCH",
	payload: CreateAssetInput | UpdateAssetInput,
	fallbackError: string,
): Promise<AssetItem> {
	const res = await apiClient<RawBackendAsset>(path, {
		method,
		body: JSON.stringify(payload),
	});
	if (!res.data) throw new Error(fallbackError);
	return mapAsset(res.data);
}

export async function getAssetsFromDb(): Promise<AssetItem[]> {
	const res = await apiClient<RawBackendAsset[]>("/assets", { method: "GET" });
	return (res.data ?? []).map(mapAsset);
}

export async function getAssetDetailFromDb(
	assetId: string,
): Promise<AssetDetail> {
	const res = await apiClient<RawBackendAsset>(`/assets/${assetId}`, {
		method: "GET",
	});
	const row = res.data;
	if (!row) throw new Error("Detail aset tidak ditemukan");

	const transactions = (row.transactions ?? []).map((tx) => ({
		id: tx.id,
		type: tx.type,
		date: tx.date,
		units: Number(tx.units ?? 0),
		price: Number(tx.price ?? 0),
		fee: Number(tx.fee ?? 0),
		totalAmount: Number(tx.totalAmount ?? 0),
		realizedPnl:
			tx.realizedPnl !== null && tx.realizedPnl !== undefined
				? Number(tx.realizedPnl)
				: null,
		notes: tx.notes ?? null,
	}));

	const realizedPnl = transactions.reduce(
		(sum, tx) => sum + (tx.realizedPnl ?? 0),
		0,
	);

	return {
		...mapAsset({ ...row, realizedPnl }),
		transactions,
	};
}

export async function createAssetInDb(
	payload: CreateAssetInput,
): Promise<AssetItem> {
	return mutateAssetInDb(
		"/assets",
		"POST",
		payload,
		"Gagal membuat aset di database",
	);
}

export async function updateAssetInDb(
	assetId: string,
	payload: UpdateAssetInput,
): Promise<AssetItem> {
	return mutateAssetInDb(
		`/assets/${assetId}`,
		"PATCH",
		payload,
		"Gagal memperbarui aset di database",
	);
}

export async function updateAssetMarketPriceInDb(
	assetId: string,
	currentPrice: number,
): Promise<AssetItem> {
	return updateAssetInDb(assetId, { currentPrice });
}

export async function syncAssetPricesInDb(): Promise<SyncMarketPricesResult> {
	const res = await apiClient<SyncMarketPricesResult>("/assets/sync-prices", {
		method: "POST",
	});
	if (!res.data) throw new Error("Gagal menyinkronkan harga pasar");
	return res.data;
}
