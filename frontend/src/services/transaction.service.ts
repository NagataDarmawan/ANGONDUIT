import { apiClient } from "@/services/api-client";
import type { AssetCurrency, TransactionActionType } from "@/types/asset.type";
import type { TransactionItem } from "@/types/transaction.type";

interface RawBackendTransaction {
	id: string;
	assetId: string;
	platformId: string;
	type: TransactionActionType;
	date: string;
	units: number | string;
	price: number | string;
	fee: number | string;
	totalAmount: number | string;
	realizedPnl?: number | string | null;
	notes?: string | null;
	asset?: {
		id: string;
		ticker: string;
		name: string;
		currency: AssetCurrency;
	};
	platform?: {
		id: string;
		name: string;
	};
}

export interface UpsertTransactionInput {
	assetId: string;
	type: TransactionActionType;
	date: string;
	units: number;
	price: number;
	fee: number;
	notes?: string;
}

function computeTotalAmount(payload: UpsertTransactionInput): number {
	switch (payload.type) {
		case "BELI":
			return payload.units * payload.price + payload.fee;
		case "JUAL":
			return payload.units * payload.price - payload.fee;
		case "DIVIDEN":
			return payload.price - payload.fee;
		default:
			return payload.units * payload.price;
	}
}

function buildTransactionBody(payload: UpsertTransactionInput): string {
	const computedTotal = computeTotalAmount(payload);
	return JSON.stringify({
		assetId: payload.assetId,
		type: payload.type,
		date: payload.date,
		units: payload.units,
		price: payload.price,
		fee: payload.fee,
		...(computedTotal > 0 ? { totalAmount: computedTotal } : {}),
		...(payload.notes !== undefined ? { notes: payload.notes } : {}),
	});
}

function mapTransaction(row: RawBackendTransaction): TransactionItem {
	return {
		id: row.id,
		assetId: row.assetId,
		platformId: row.platformId,
		type: row.type,
		date: row.date,
		units: Number(row.units ?? 0),
		price: Number(row.price ?? 0),
		fee: Number(row.fee ?? 0),
		totalAmount: Number(row.totalAmount ?? 0),
		realizedPnl:
			row.realizedPnl !== null && row.realizedPnl !== undefined
				? Number(row.realizedPnl)
				: null,
		notes: row.notes ?? null,
		asset: row.asset ?? {
			id: row.assetId,
			ticker: "-",
			name: "",
			currency: "IDR",
		},
		platform: row.platform ?? {
			id: row.platformId,
			name: "-",
		},
	};
}

export async function getTransactionsFromDb(
	assetId?: string,
): Promise<TransactionItem[]> {
	const query = assetId ? `?assetId=${encodeURIComponent(assetId)}` : "";
	const res = await apiClient<RawBackendTransaction[]>(
		`/transactions${query}`,
		{ method: "GET" },
	);
	return (res.data ?? []).map(mapTransaction);
}

export async function createTransactionInDb(
	payload: UpsertTransactionInput,
): Promise<void> {
	await apiClient<unknown>("/transactions", {
		method: "POST",
		body: buildTransactionBody(payload),
	});
}

export async function updateTransactionInDb(
	transactionId: string,
	payload: UpsertTransactionInput,
): Promise<void> {
	await apiClient<unknown>(`/transactions/${transactionId}`, {
		method: "PATCH",
		body: buildTransactionBody(payload),
	});
}

export async function deleteTransactionInDb(
	transactionId: string,
): Promise<void> {
	await apiClient<null>(`/transactions/${transactionId}`, {
		method: "DELETE",
	});
}
